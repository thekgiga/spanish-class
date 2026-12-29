import { Resend } from "resend";
import type { AvailabilitySlot, UserPublic } from "@spanish-class/shared";
import { generateBookingIcs, generateCancellationIcs } from "./ics.js";
import { prisma } from "../lib/prisma.js";
import { getMeetingProvider } from "./meeting-provider.js";
import { queueEmail } from "../lib/queue.js";

// In local dev (and in CI/tests) we usually don't want to actually send mail.
// Resend's constructor throws if the key is empty, and we don't want to
// require operators to invent a placeholder. Treat missing or placeholder
// keys as "log only" — outgoing emails go to stdout instead of the wire.
const apiKey = process.env.RESEND_API_KEY;
const isLiveKey =
  !!apiKey && apiKey.length > 0 && !apiKey.startsWith("re_local");

type ResendLike = Pick<Resend, "emails">;
const resend: ResendLike = isLiveKey
  ? new Resend(apiKey)
  : {
      emails: {
        send: async (opts: Parameters<Resend["emails"]["send"]>[0]) => {
          // Print one line per "send"; useful for local smoke testing.
          const to = Array.isArray((opts as any).to)
            ? (opts as any).to.join(", ")
            : (opts as any).to;
          console.log(
            `[email:mock] to=${to} subject=${JSON.stringify((opts as any).subject)} from=${(opts as any).from}`,
          );
          return {
            data: { id: `mock_${Date.now()}` },
            error: null,
          } as Awaited<ReturnType<Resend["emails"]["send"]>>;
        },
      } as unknown as Resend["emails"],
    };

if (!isLiveKey) {
  console.warn(
    "[email] RESEND_API_KEY missing or placeholder — emails will be logged to stdout, not sent.",
  );
}

const EMAIL_FROM =
  process.env.EMAIL_FROM || "Elite Education <noreply@elite-education.rs>";
const PROFESSOR_EMAIL =
  process.env.PROFESSOR_EMAIL || "info@elite-education.rs";
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";

// Exported for use by the BullMQ email worker in worker.ts
export { resend, isLiveKey, EMAIL_FROM };

// Helper function to log emails
async function logEmail(params: {
  emailType: string;
  fromAddress: string;
  toAddress: string;
  subject: string;
  htmlContent: string;
  status: "sent" | "failed";
  error?: string;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  try {
    await prisma.emailLog.create({
      data: {
        emailType: params.emailType,
        fromAddress: params.fromAddress,
        toAddress: params.toAddress,
        subject: params.subject,
        htmlContent: params.htmlContent,
        status: params.status,
        error: params.error,
        metadata: params.metadata ? JSON.stringify(params.metadata) : null,
      },
    });
  } catch (err) {
    console.error("Failed to log email:", err);
  }

  // J8: If the send failed and we have a live Resend key, enqueue for retry via BullMQ.
  // The emailQueue is configured with 3 attempts + exponential backoff.
  if (params.status === "failed" && isLiveKey) {
    queueEmail({
      type: params.emailType as Parameters<typeof queueEmail>[0]["type"],
      to: params.toAddress,
      subject: params.subject,
      html: params.htmlContent,
      metadata: { originalEmailType: params.emailType },
    }).catch((err: unknown) => {
      console.error("[email] Failed to enqueue retry for", params.emailType, err);
    });
  }
}

/**
 * Helper function to get email locale from user's language preference
 * Maps user.languagePreference to supported email locales (en, sr, es)
 * Falls back to 'en' if preference is invalid or missing
 *
 * Usage in email functions:
 * ```ts
 * const locale = getEmailLocale(student.languagePreference);
 * // Use locale with React Email templates:
 * // const html = await render(BookingConfirmation({ ...props, locale }));
 * ```
 *
 * @example
 * // For student emails
 * const studentLocale = getEmailLocale(student.languagePreference);
 *
 * @example
 * // For professor emails
 * const professorLocale = getEmailLocale(professor.languagePreference);
 *
 * NOTE: Current email functions use inline HTML templates without i18n support.
 * TODO: Migrate to React Email templates in /emails/templates/ which support
 * multi-language via the locale prop. React Email templates already exist with
 * full i18n support for en/sr/es.
 */
export function getEmailLocale(
  languagePreference?: string | null,
): "en" | "sr" | "es" {
  if (!languagePreference) {
    return "en";
  }

  const locale = languagePreference.toLowerCase();
  if (locale === "sr" || locale === "es") {
    return locale;
  }

  return "en";
}

// Simple booking confirmation for professor direct booking
interface SimpleBookingConfirmationData {
  studentEmail: string;
  studentName: string;
  professorName: string;
  slotTitle: string;
  startTime: Date;
  endTime: Date;
  meetLink?: string | null;
}

export async function sendBookingConfirmation(
  data: SimpleBookingConfirmationData,
): Promise<void> {
  const {
    studentEmail,
    studentName,
    professorName,
    slotTitle,
    startTime,
    endTime,
    meetLink,
  } = data;

  const duration = Math.round(
    (new Date(endTime).getTime() - new Date(startTime).getTime()) / 60000,
  );
  const dateStr = formatDateTime(startTime);

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1f36; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #1a1f36 0%, #2d3748 100%); color: white; padding: 30px; text-align: center; border-radius: 12px 12px 0 0; }
        .content { background: #ffffff; padding: 30px; border: 1px solid #e2e8f0; border-top: none; }
        .footer { background: #f7fafc; padding: 20px; text-align: center; font-size: 14px; color: #718096; border-radius: 0 0 12px 12px; border: 1px solid #e2e8f0; border-top: none; }
        .details { background: #f7fafc; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .button { display: inline-block; background: #f5a623; color: #1a1f36; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 10px 5px; }
        .meet-link { background: #4285f4; color: white; }
        h1 { margin: 0; font-size: 24px; }
        .emoji { font-size: 32px; margin-bottom: 10px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="emoji">🗓️</div>
          <h1>You've Been Scheduled!</h1>
        </div>
        <div class="content">
          <p>Hi ${studentName.split(" ")[0]},</p>
          <p>${professorName} has scheduled a Spanish class for you! Here are the details:</p>

          <div class="details">
            <p><strong>Session:</strong> ${slotTitle}</p>
            <p><strong>Date & Time:</strong> ${dateStr}</p>
            <p><strong>Duration:</strong> ${duration} minutes</p>
            <p><strong>Professor:</strong> ${professorName}</p>
          </div>

          <div style="text-align: center; margin-top: 30px;">
            ${meetLink ? `<a href="${meetLink}" class="button meet-link">Join Video Class</a>` : ""}
            <a href="${FRONTEND_URL}/dashboard/bookings" class="button">View My Bookings</a>
          </div>
        </div>
        <div class="footer">
          <p>Spanish Class Platform</p>
          <p>If you need to cancel, please do so at least 24 hours in advance.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const subject = `🗓️ Class Scheduled: ${slotTitle} - ${dateStr}`;

  try {
    const { data, error } = await resend.emails.send({
      from: EMAIL_FROM,
      to: studentEmail,
      subject,
      html,
    });

    if (error) {
      await logEmail({
        emailType: "booking_confirmation_simple",
        fromAddress: EMAIL_FROM,
        toAddress: studentEmail,
        subject,
        htmlContent: html,
        status: "failed",
        error: error.message,
        metadata: {
          studentName,
          professorName,
          slotTitle,
          startTime: startTime.toISOString(),
        },
      });
      throw new Error(error.message);
    }

    await logEmail({
      emailType: "booking_confirmation_simple",
      fromAddress: EMAIL_FROM,
      toAddress: studentEmail,
      subject,
      htmlContent: html,
      status: "sent",
      metadata: {
        studentName,
        professorName,
        slotTitle,
        startTime: startTime.toISOString(),
        resendId: data?.id,
      },
    });
  } catch (err) {
    // Only log if not already logged above (i.e., not a Resend API error)
    if (!(err instanceof Error && err.message.includes("domain"))) {
      await logEmail({
        emailType: "booking_confirmation_simple",
        fromAddress: EMAIL_FROM,
        toAddress: studentEmail,
        subject,
        htmlContent: html,
        status: "failed",
        error: err instanceof Error ? err.message : String(err),
        metadata: {
          studentName,
          professorName,
          slotTitle,
          startTime: startTime.toISOString(),
        },
      });
    }
    throw err;
  }
}

function formatDateTime(
  date: Date,
  timezone: string = "Europe/Madrid",
): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: timezone,
    timeZoneName: "short",
  }).format(new Date(date));
}

interface BookingEmailData {
  slot: AvailabilitySlot;
  professor: UserPublic;
  student: UserPublic;
}

export async function sendBookingConfirmationToStudent(
  data: BookingEmailData,
): Promise<void> {
  const { slot, professor, student } = data;

  // Get meeting URL from Jitsi
  let meetingUrl: string | null = null;
  if (slot.meetLink) {
    const provider = getMeetingProvider();
    meetingUrl = provider.getJoinUrl(
      slot.meetLink,
      `${student.firstName} ${student.lastName}`,
    );
  }

  const icsContent = await generateBookingIcs({
    slot,
    professor,
    student,
    meetLink: meetingUrl,
  });

  const icsBuffer = Buffer.from(icsContent, "utf-8");

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1f36; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #1a1f36 0%, #2d3748 100%); color: white; padding: 30px; text-align: center; border-radius: 12px 12px 0 0; }
        .content { background: #ffffff; padding: 30px; border: 1px solid #e2e8f0; border-top: none; }
        .footer { background: #f7fafc; padding: 20px; text-align: center; font-size: 14px; color: #718096; border-radius: 0 0 12px 12px; border: 1px solid #e2e8f0; border-top: none; }
        .details { background: #f7fafc; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .details-row { display: flex; margin-bottom: 10px; }
        .label { font-weight: 600; color: #4a5568; min-width: 100px; }
        .button { display: inline-block; background: #f5a623; color: #1a1f36; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 10px 5px; }
        .meet-link { background: #4285f4; color: white; }
        h1 { margin: 0; font-size: 24px; }
        .emoji { font-size: 32px; margin-bottom: 10px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="emoji">🎉</div>
          <h1>Booking Confirmed!</h1>
        </div>
        <div class="content">
          <p>Hi ${student.firstName},</p>
          <p>Your Spanish class has been successfully booked! Here are the details:</p>

          <div class="details">
            <div class="details-row">
              <span class="label">Session:</span>
              <span>${slot.title || "Spanish Class"}</span>
            </div>
            <div class="details-row">
              <span class="label">Date & Time:</span>
              <span>${formatDateTime(slot.startTime, student.timezone)}</span>
            </div>
            <div class="details-row">
              <span class="label">Duration:</span>
              <span>${Math.round((new Date(slot.endTime).getTime() - new Date(slot.startTime).getTime()) / 60000)} minutes</span>
            </div>
            <div class="details-row">
              <span class="label">Professor:</span>
              <span>${professor.firstName} ${professor.lastName}</span>
            </div>
            <div class="details-row">
              <span class="label">Type:</span>
              <span>${slot.slotType === "GROUP" ? "Group Session" : "Individual Session"}</span>
            </div>
          </div>

          ${slot.description ? `<p><strong>Description:</strong> ${slot.description}</p>` : ""}

          <div style="text-align: center; margin-top: 30px;">
            ${meetingUrl ? `<a href="${meetingUrl}" class="button meet-link">Join Video Class</a>` : ""}
            <a href="${FRONTEND_URL}/dashboard/bookings" class="button">View My Bookings</a>
          </div>

          <p style="margin-top: 30px; color: #718096; font-size: 14px;">
            A calendar invitation (.ics file) is attached to this email. Add it to your calendar to receive reminders.
          </p>
        </div>
        <div class="footer">
          <p>Spanish Class Platform</p>
          <p>If you need to cancel, please do so at least 24 hours in advance.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const subject = `✅ Booking Confirmed: ${slot.title || "Spanish Class"} - ${formatDateTime(slot.startTime, student.timezone)}`;

  try {
    const { data, error } = await resend.emails.send({
      from: EMAIL_FROM,
      to: student.email,
      subject,
      html,
      attachments: [
        {
          filename: "spanish-class.ics",
          content: icsBuffer,
        },
      ],
    });

    if (error) {
      await logEmail({
        emailType: "booking_confirmation_student",
        fromAddress: EMAIL_FROM,
        toAddress: student.email,
        subject,
        htmlContent: html,
        status: "failed",
        error: error.message,
        metadata: {
          studentId: student.id,
          slotId: slot.id,
          professorId: professor.id,
        },
      });
      throw new Error(error.message);
    }

    await logEmail({
      emailType: "booking_confirmation_student",
      fromAddress: EMAIL_FROM,
      toAddress: student.email,
      subject,
      htmlContent: html,
      status: "sent",
      metadata: {
        studentId: student.id,
        slotId: slot.id,
        professorId: professor.id,
        resendId: data?.id,
      },
    });
  } catch (err) {
    if (!(err instanceof Error && err.message.includes("domain"))) {
      await logEmail({
        emailType: "booking_confirmation_student",
        fromAddress: EMAIL_FROM,
        toAddress: student.email,
        subject,
        htmlContent: html,
        status: "failed",
        error: err instanceof Error ? err.message : String(err),
        metadata: {
          studentId: student.id,
          slotId: slot.id,
          professorId: professor.id,
        },
      });
    }
    throw err;
  }
}

export async function sendBookingNotificationToProfessor(
  data: BookingEmailData,
): Promise<void> {
  const { slot, professor, student } = data;

  // Get meeting URL from Jitsi
  let meetingUrl: string | null = null;
  if (slot.meetLink) {
    const provider = getMeetingProvider();
    meetingUrl = provider.getJoinUrl(
      slot.meetLink,
      `${professor.firstName} ${professor.lastName}`,
    );
  }

  const icsContent = await generateBookingIcs({
    slot,
    professor,
    student,
    meetLink: meetingUrl,
  });

  const icsBuffer = Buffer.from(icsContent, "utf-8");

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1f36; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #1a1f36 0%, #2d3748 100%); color: white; padding: 30px; text-align: center; border-radius: 12px 12px 0 0; }
        .content { background: #ffffff; padding: 30px; border: 1px solid #e2e8f0; border-top: none; }
        .footer { background: #f7fafc; padding: 20px; text-align: center; font-size: 14px; color: #718096; border-radius: 0 0 12px 12px; border: 1px solid #e2e8f0; border-top: none; }
        .details { background: #f7fafc; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .details-row { display: flex; margin-bottom: 10px; }
        .label { font-weight: 600; color: #4a5568; min-width: 100px; }
        .button { display: inline-block; background: #f5a623; color: #1a1f36; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 10px 5px; }
        h1 { margin: 0; font-size: 24px; }
        .emoji { font-size: 32px; margin-bottom: 10px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="emoji">📚</div>
          <h1>New Booking!</h1>
        </div>
        <div class="content">
          <p>Hi ${professor.firstName},</p>
          <p>A student has booked a session with you. Here are the details:</p>

          <div class="details">
            <div class="details-row">
              <span class="label">Student:</span>
              <span>${student.firstName} ${student.lastName}</span>
            </div>
            <div class="details-row">
              <span class="label">Email:</span>
              <span>${student.email}</span>
            </div>
            <div class="details-row">
              <span class="label">Session:</span>
              <span>${slot.title || "Spanish Class"}</span>
            </div>
            <div class="details-row">
              <span class="label">Date & Time:</span>
              <span>${formatDateTime(slot.startTime, professor.timezone)}</span>
            </div>
            <div class="details-row">
              <span class="label">Participants:</span>
              <span>${slot.currentParticipants + 1}/${slot.maxParticipants}</span>
            </div>
          </div>

          <div style="text-align: center; margin-top: 30px;">
            <a href="${FRONTEND_URL}/admin/students/${student.id}" class="button">View Student Profile</a>
          </div>
        </div>
        <div class="footer">
          <p>Spanish Class Platform</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const subject = `📚 New Booking: ${student.firstName} ${student.lastName} - ${formatDateTime(slot.startTime, professor.timezone)}`;

  try {
    const { data, error } = await resend.emails.send({
      from: EMAIL_FROM,
      to: PROFESSOR_EMAIL,
      subject,
      html,
      attachments: [
        {
          filename: "spanish-class.ics",
          content: icsBuffer,
        },
      ],
    });

    if (error) {
      await logEmail({
        emailType: "booking_notification_professor",
        fromAddress: EMAIL_FROM,
        toAddress: PROFESSOR_EMAIL,
        subject,
        htmlContent: html,
        status: "failed",
        error: error.message,
        metadata: {
          studentId: student.id,
          slotId: slot.id,
          professorId: professor.id,
        },
      });
      throw new Error(error.message);
    }

    await logEmail({
      emailType: "booking_notification_professor",
      fromAddress: EMAIL_FROM,
      toAddress: PROFESSOR_EMAIL,
      subject,
      htmlContent: html,
      status: "sent",
      metadata: {
        studentId: student.id,
        slotId: slot.id,
        professorId: professor.id,
        resendId: data?.id,
      },
    });
  } catch (err) {
    if (!(err instanceof Error && err.message.includes("domain"))) {
      await logEmail({
        emailType: "booking_notification_professor",
        fromAddress: EMAIL_FROM,
        toAddress: PROFESSOR_EMAIL,
        subject,
        htmlContent: html,
        status: "failed",
        error: err instanceof Error ? err.message : String(err),
        metadata: {
          studentId: student.id,
          slotId: slot.id,
          professorId: professor.id,
        },
      });
    }
    throw err;
  }
}

export async function sendCancellationToStudent(
  data: BookingEmailData & {
    reason?: string;
    cancelledBy: "student" | "professor";
  },
): Promise<void> {
  const { slot, professor, student, reason, cancelledBy } = data;

  const icsContent = await generateCancellationIcs({
    slot,
    professor,
    student,
  });

  const icsBuffer = Buffer.from(icsContent, "utf-8");

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1f36; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #e53e3e; color: white; padding: 30px; text-align: center; border-radius: 12px 12px 0 0; }
        .content { background: #ffffff; padding: 30px; border: 1px solid #e2e8f0; border-top: none; }
        .footer { background: #f7fafc; padding: 20px; text-align: center; font-size: 14px; color: #718096; border-radius: 0 0 12px 12px; border: 1px solid #e2e8f0; border-top: none; }
        .details { background: #fff5f5; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #fed7d7; }
        .button { display: inline-block; background: #f5a623; color: #1a1f36; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 10px 5px; }
        h1 { margin: 0; font-size: 24px; }
        .emoji { font-size: 32px; margin-bottom: 10px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="emoji">❌</div>
          <h1>Session Cancelled</h1>
        </div>
        <div class="content">
          <p>Hi ${student.firstName},</p>
          <p>${cancelledBy === "student" ? "Your booking has been cancelled as requested." : "We regret to inform you that the following session has been cancelled by the professor."}</p>

          <div class="details">
            <p><strong>Session:</strong> ${slot.title || "Spanish Class"}</p>
            <p><strong>Date & Time:</strong> ${formatDateTime(slot.startTime, student.timezone)}</p>
            ${reason ? `<p><strong>Reason:</strong> ${reason}</p>` : ""}
          </div>

          <div style="text-align: center; margin-top: 30px;">
            <a href="${FRONTEND_URL}/dashboard/book" class="button">Book Another Session</a>
          </div>
        </div>
        <div class="footer">
          <p>Spanish Class Platform</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const subject = `❌ Session Cancelled: ${slot.title || "Spanish Class"} - ${formatDateTime(slot.startTime, student.timezone)}`;

  try {
    const { data, error } = await resend.emails.send({
      from: EMAIL_FROM,
      to: student.email,
      subject,
      html,
      attachments: [
        {
          filename: "cancellation.ics",
          content: icsBuffer,
        },
      ],
    });

    if (error) {
      await logEmail({
        emailType: "cancellation_student",
        fromAddress: EMAIL_FROM,
        toAddress: student.email,
        subject,
        htmlContent: html,
        status: "failed",
        error: error.message,
        metadata: {
          studentId: student.id,
          slotId: slot.id,
          cancelledBy,
          reason,
        },
      });
      throw new Error(error.message);
    }

    await logEmail({
      emailType: "cancellation_student",
      fromAddress: EMAIL_FROM,
      toAddress: student.email,
      subject,
      htmlContent: html,
      status: "sent",
      metadata: {
        studentId: student.id,
        slotId: slot.id,
        cancelledBy,
        reason,
        resendId: data?.id,
      },
    });
  } catch (err) {
    if (!(err instanceof Error && err.message.includes("domain"))) {
      await logEmail({
        emailType: "cancellation_student",
        fromAddress: EMAIL_FROM,
        toAddress: student.email,
        subject,
        htmlContent: html,
        status: "failed",
        error: err instanceof Error ? err.message : String(err),
        metadata: {
          studentId: student.id,
          slotId: slot.id,
          cancelledBy,
          reason,
        },
      });
    }
    throw err;
  }
}

export async function sendCancellationToProfessor(
  data: BookingEmailData & { reason?: string },
): Promise<void> {
  const { slot, professor, student, reason } = data;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1f36; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #e53e3e; color: white; padding: 30px; text-align: center; border-radius: 12px 12px 0 0; }
        .content { background: #ffffff; padding: 30px; border: 1px solid #e2e8f0; border-top: none; }
        .footer { background: #f7fafc; padding: 20px; text-align: center; font-size: 14px; color: #718096; border-radius: 0 0 12px 12px; border: 1px solid #e2e8f0; border-top: none; }
        .details { background: #fff5f5; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #fed7d7; }
        .button { display: inline-block; background: #f5a623; color: #1a1f36; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; }
        h1 { margin: 0; font-size: 24px; }
        .emoji { font-size: 32px; margin-bottom: 10px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="emoji">❌</div>
          <h1>Booking Cancelled</h1>
        </div>
        <div class="content">
          <p>Hi ${professor.firstName},</p>
          <p>A student has cancelled their booking:</p>

          <div class="details">
            <p><strong>Student:</strong> ${student.firstName} ${student.lastName}</p>
            <p><strong>Session:</strong> ${slot.title || "Spanish Class"}</p>
            <p><strong>Date & Time:</strong> ${formatDateTime(slot.startTime, professor.timezone)}</p>
            ${reason ? `<p><strong>Reason:</strong> ${reason}</p>` : ""}
          </div>

          <p>The slot is now available for other students to book.</p>

          <div style="text-align: center; margin-top: 30px;">
            <a href="${FRONTEND_URL}/admin/calendar" class="button">View Calendar</a>
          </div>
        </div>
        <div class="footer">
          <p>Spanish Class Platform</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const subject = `❌ Booking Cancelled: ${student.firstName} ${student.lastName} - ${formatDateTime(slot.startTime, professor.timezone)}`;

  try {
    const { data, error } = await resend.emails.send({
      from: EMAIL_FROM,
      to: PROFESSOR_EMAIL,
      subject,
      html,
    });

    if (error) {
      await logEmail({
        emailType: "cancellation_professor",
        fromAddress: EMAIL_FROM,
        toAddress: PROFESSOR_EMAIL,
        subject,
        htmlContent: html,
        status: "failed",
        error: error.message,
        metadata: {
          studentId: student.id,
          slotId: slot.id,
          professorId: professor.id,
          reason,
        },
      });
      throw new Error(error.message);
    }

    await logEmail({
      emailType: "cancellation_professor",
      fromAddress: EMAIL_FROM,
      toAddress: PROFESSOR_EMAIL,
      subject,
      htmlContent: html,
      status: "sent",
      metadata: {
        studentId: student.id,
        slotId: slot.id,
        professorId: professor.id,
        reason,
        resendId: data?.id,
      },
    });
  } catch (err) {
    if (!(err instanceof Error && err.message.includes("domain"))) {
      await logEmail({
        emailType: "cancellation_professor",
        fromAddress: EMAIL_FROM,
        toAddress: PROFESSOR_EMAIL,
        subject,
        htmlContent: html,
        status: "failed",
        error: err instanceof Error ? err.message : String(err),
        metadata: {
          studentId: student.id,
          slotId: slot.id,
          professorId: professor.id,
          reason,
        },
      });
    }
    throw err;
  }
}

// Email verification
interface VerificationEmailData {
  email: string;
  firstName: string;
  verificationToken: string;
}

export async function sendVerificationEmail(
  data: VerificationEmailData,
): Promise<void> {
  const { email, firstName, verificationToken } = data;

  const verificationUrl = `${FRONTEND_URL}/verify-email?token=${verificationToken}`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1f36; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #1a1f36 0%, #2d3748 100%); color: white; padding: 30px; text-align: center; border-radius: 12px 12px 0 0; }
        .content { background: #ffffff; padding: 30px; border: 1px solid #e2e8f0; border-top: none; }
        .footer { background: #f7fafc; padding: 20px; text-align: center; font-size: 14px; color: #718096; border-radius: 0 0 12px 12px; border: 1px solid #e2e8f0; border-top: none; }
        .button { display: inline-block; background: #f5a623; color: #1a1f36; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 20px 0; }
        .warning { background: #fffbeb; border: 1px solid #fbbf24; padding: 15px; border-radius: 8px; margin: 20px 0; color: #92400e; }
        h1 { margin: 0; font-size: 24px; }
        .emoji { font-size: 32px; margin-bottom: 10px; }
        .link-text { word-break: break-all; font-size: 12px; color: #718096; margin-top: 15px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="emoji">✉️</div>
          <h1>Verify Your Email</h1>
        </div>
        <div class="content">
          <p>Hi ${firstName},</p>
          <p>Welcome to Spanish Class! Please verify your email address to activate your account and start booking classes.</p>

          <div style="text-align: center;">
            <a href="${verificationUrl}" class="button">Verify Email Address</a>
          </div>

          <div class="warning">
            <strong>Important:</strong> This verification link will expire in 24 hours. If you didn't create an account with Spanish Class, you can safely ignore this email.
          </div>

          <p class="link-text">
            If the button doesn't work, copy and paste this link into your browser:<br>
            ${verificationUrl}
          </p>
        </div>
        <div class="footer">
          <p>Spanish Class Platform</p>
          <p>This is an automated message. Please do not reply to this email.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const subject = "✉️ Verify your email - Spanish Class";

  try {
    const { data: resendData, error } = await resend.emails.send({
      from: EMAIL_FROM,
      to: email,
      subject,
      html,
    });

    if (error) {
      await logEmail({
        emailType: "email_verification",
        fromAddress: EMAIL_FROM,
        toAddress: email,
        subject,
        htmlContent: html,
        status: "failed",
        error: error.message,
        metadata: { firstName },
      });
      throw new Error(error.message);
    }

    await logEmail({
      emailType: "email_verification",
      fromAddress: EMAIL_FROM,
      toAddress: email,
      subject,
      htmlContent: html,
      status: "sent",
      metadata: { firstName, resendId: resendData?.id },
    });
  } catch (err) {
    if (!(err instanceof Error && err.message.includes("domain"))) {
      await logEmail({
        emailType: "email_verification",
        fromAddress: EMAIL_FROM,
        toAddress: email,
        subject,
        htmlContent: html,
        status: "failed",
        error: err instanceof Error ? err.message : String(err),
        metadata: { firstName },
      });
    }
    throw err;
  }
}

// Private Invitation Email
interface PrivateInvitationEmailData {
  student: UserPublic;
  professor: UserPublic;
  slot: {
    title?: string | null;
    startTime: Date;
    endTime: Date;
  };
  meetLink?: string | null;
}

export async function sendPrivateInvitationEmail(
  data: PrivateInvitationEmailData,
): Promise<void> {
  const { student, professor, slot, meetLink } = data;

  const duration = Math.round(
    (new Date(slot.endTime).getTime() - new Date(slot.startTime).getTime()) /
      60000,
  );
  const dateStr = formatDateTime(slot.startTime, student.timezone);

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1f36; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #1a1f36 0%, #2d3748 100%); color: white; padding: 30px; text-align: center; border-radius: 12px 12px 0 0; }
        .content { background: #ffffff; padding: 30px; border: 1px solid #e2e8f0; border-top: none; }
        .footer { background: #f7fafc; padding: 20px; text-align: center; font-size: 14px; color: #718096; border-radius: 0 0 12px 12px; border: 1px solid #e2e8f0; border-top: none; }
        .button { display: inline-block; background: #f5a623; color: #1a1f36; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 10px 5px; }
        .meet-link { background: #10b981; color: white; }
        .details { background: #f7fafc; padding: 20px; border-radius: 8px; margin: 20px 0; }
        h1 { margin: 0; font-size: 24px; }
        .emoji { font-size: 32px; margin-bottom: 10px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="emoji">📅</div>
          <h1>Private Class Invitation</h1>
        </div>
        <div class="content">
          <p>Hi ${student.firstName},</p>
          <p>${professor.firstName} ${professor.lastName} has scheduled a private Spanish class for you! This confirms your offline arrangement.</p>

          <div class="details">
            <p><strong>Session:</strong> ${slot.title || "Spanish Class"}</p>
            <p><strong>Date & Time:</strong> ${dateStr}</p>
            <p><strong>Duration:</strong> ${duration} minutes</p>
            <p><strong>Professor:</strong> ${professor.firstName} ${professor.lastName}</p>
            <p><strong>Type:</strong> Private Session (For You Only)</p>
          </div>

          <p style="margin: 20px 0; padding: 15px; background: #fffbeb; border: 1px solid #fbbf24; border-radius: 8px; color: #92400e;">
            <strong>Note:</strong> This is a confirmed private session based on your agreement with ${professor.firstName}. No further action is needed from you - the class is already booked!
          </p>

          <div style="text-align: center; margin-top: 30px;">
            ${meetLink ? `<a href="${meetLink}" class="button meet-link">Join Video Class</a>` : ""}
            <a href="${FRONTEND_URL}/dashboard/bookings" class="button">View My Bookings</a>
          </div>
        </div>
        <div class="footer">
          <p>Spanish Class Platform</p>
          <p>If you need to reschedule or cancel, please contact ${professor.firstName} directly or cancel through the platform at least 2 hours in advance.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const subject = `📅 Private Class Scheduled: ${slot.title || "Spanish Class"} - ${formatDateTime(slot.startTime, student.timezone)}`;

  try {
    const { data: resendData, error } = await resend.emails.send({
      from: EMAIL_FROM,
      to: student.email,
      subject,
      html,
    });

    if (error) {
      await logEmail({
        emailType: "private_invitation",
        fromAddress: EMAIL_FROM,
        toAddress: student.email,
        subject,
        htmlContent: html,
        status: "failed",
        error: error.message,
        metadata: {
          studentId: student.id,
          professorId: professor.id,
        },
      });
      throw new Error(error.message);
    }

    await logEmail({
      emailType: "private_invitation",
      fromAddress: EMAIL_FROM,
      toAddress: student.email,
      subject,
      htmlContent: html,
      status: "sent",
      metadata: {
        studentId: student.id,
        professorId: professor.id,
        resendId: resendData?.id,
      },
    });
  } catch (err) {
    if (!(err instanceof Error && err.message.includes("domain"))) {
      await logEmail({
        emailType: "private_invitation",
        fromAddress: EMAIL_FROM,
        toAddress: student.email,
        subject,
        htmlContent: html,
        status: "failed",
        error: err instanceof Error ? err.message : String(err),
        metadata: {
          studentId: student.id,
          professorId: professor.id,
        },
      });
    }
    throw err;
  }
}

// New confirmation workflow email functions

interface ConfirmationEmailData {
  slot: AvailabilitySlot;
  professor: UserPublic;
  student: UserPublic;
  confirmationToken?: string;
  expiresAt?: Date;
  reason?: string;
  price?: number;
}

/**
 * Send confirmation request to professor (T039)
 */
export async function sendConfirmationRequestToProfessor(
  data: ConfirmationEmailData,
  options?: { isReminder?: boolean },
): Promise<void> {
  const { slot, professor, student, confirmationToken, expiresAt } = data;

  if (!confirmationToken || !expiresAt) {
    throw new Error("Confirmation token and expiry date are required");
  }

  const duration = Math.round(
    (new Date(slot.endTime).getTime() - new Date(slot.startTime).getTime()) /
      60000,
  );
  const dateStr = formatDateTime(slot.startTime, professor.timezone);

  const confirmUrl = `${FRONTEND_URL}/bookings/confirm?token=${confirmationToken}`;
  const rejectUrl = `${FRONTEND_URL}/bookings/reject?token=${confirmationToken}`;

  const hoursUntilExpiry = Math.round(
    (expiresAt.getTime() - Date.now()) / (1000 * 60 * 60),
  );

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1f36; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #1a1f36 0%, #2d3748 100%); color: white; padding: 30px; text-align: center; border-radius: 12px 12px 0 0; }
        .content { background: #ffffff; padding: 30px; border: 1px solid #e2e8f0; border-top: none; }
        .footer { background: #f7fafc; padding: 20px; text-align: center; font-size: 14px; color: #718096; border-radius: 0 0 12px 12px; border: 1px solid #e2e8f0; border-top: none; }
        .details { background: #f7fafc; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .button { display: inline-block; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 10px 5px; }
        .confirm-button { background: #10b981; color: white; }
        .reject-button { background: #ef4444; color: white; }
        .warning { background: #fef3c7; padding: 15px; border-radius: 8px; border-left: 4px solid #f59e0b; margin: 20px 0; color: #92400e; }
        h1 { margin: 0; font-size: 24px; }
        .emoji { font-size: 32px; margin-bottom: 10px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="emoji">📋</div>
          <h1>New Booking Request</h1>
        </div>
        <div class="content">
          <p>Hi ${professor.firstName},</p>
          <p>A student has requested to book your class. Please review and respond within 48 hours.</p>

          <div class="details">
            <p><strong>Student:</strong> ${student.firstName} ${student.lastName}</p>
            <p><strong>Class Time:</strong> ${dateStr}</p>
            <p><strong>Duration:</strong> ${duration} minutes</p>
            ${slot.title ? `<p><strong>Class:</strong> ${slot.title}</p>` : ""}
          </div>

          <div style="text-align: center; margin: 30px 0;">
            <a href="${confirmUrl}" class="button confirm-button">✓ Confirm Booking</a>
            <a href="${rejectUrl}" class="button reject-button">✗ Reject Booking</a>
          </div>

          <div class="warning">
            <strong>⏰ Action Required:</strong> This request will expire automatically if not acted upon within 48 hours (expires in ${hoursUntilExpiry} hours).
          </div>
        </div>
        <div class="footer">
          <p>Spanish Class Platform</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const subject = options?.isReminder
    ? `⚠️ Reminder: Booking awaiting confirmation — ${hoursUntilExpiry}h left (${student.firstName} ${student.lastName})`
    : `New Booking Request from ${student.firstName} ${student.lastName} - Action Required`;

  try {
    const { data: resendData, error } = await resend.emails.send({
      from: EMAIL_FROM,
      to: professor.email,
      subject,
      html,
    });

    if (error) {
      await logEmail({
        emailType: "confirmation_request",
        fromAddress: EMAIL_FROM,
        toAddress: professor.email,
        subject,
        htmlContent: html,
        status: "failed",
        error: error.message,
      });
      throw new Error(error.message);
    }

    await logEmail({
      emailType: "confirmation_request",
      fromAddress: EMAIL_FROM,
      toAddress: professor.email,
      subject,
      htmlContent: html,
      status: "sent",
      metadata: { resendId: resendData?.id },
    });
  } catch (err) {
    console.error("Failed to send confirmation request:", err);
    throw err;
  }
}

/**
 * Send pending confirmation notification to student (T040)
 */
export async function sendPendingConfirmationToStudent(
  data: ConfirmationEmailData,
): Promise<void> {
  const { slot, professor, student } = data;

  const dateStr = formatDateTime(slot.startTime, student.timezone);

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1f36; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); color: white; padding: 30px; text-align: center; border-radius: 12px 12px 0 0; }
        .content { background: #ffffff; padding: 30px; border: 1px solid #e2e8f0; border-top: none; }
        .footer { background: #f7fafc; padding: 20px; text-align: center; font-size: 14px; color: #718096; border-radius: 0 0 12px 12px; border: 1px solid #e2e8f0; border-top: none; }
        .details { background: #eff6ff; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6; }
        .steps { background: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .step { margin: 10px 0; color: #1e40af; }
        h1 { margin: 0; font-size: 24px; }
        .emoji { font-size: 32px; margin-bottom: 10px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="emoji">⏳</div>
          <h1>Booking Request Submitted</h1>
        </div>
        <div class="content">
          <p>Hi ${student.firstName},</p>
          <p>We've sent your booking request to ${professor.firstName} ${professor.lastName}. They have 48 hours to confirm or reject it.</p>

          <div class="details">
            <p><strong>Professor:</strong> ${professor.firstName} ${professor.lastName}</p>
            <p><strong>Requested Time:</strong> ${dateStr}</p>
          </div>

          <div class="steps">
            <p><strong>What happens next?</strong></p>
            <p class="step">✓ The professor will review your request</p>
            <p class="step">✓ You'll receive an email once they confirm or reject</p>
            <p class="step">✓ If not confirmed within 48 hours, the request will expire</p>
          </div>
        </div>
        <div class="footer">
          <p>Spanish Class Platform</p>
          <p>You can view your booking status in your dashboard.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const subject = `Booking Request Submitted - Awaiting Confirmation`;

  try {
    const { data: resendData, error } = await resend.emails.send({
      from: EMAIL_FROM,
      to: student.email,
      subject,
      html,
    });

    if (error) {
      await logEmail({
        emailType: "pending_confirmation",
        fromAddress: EMAIL_FROM,
        toAddress: student.email,
        subject,
        htmlContent: html,
        status: "failed",
        error: error.message,
      });
      throw new Error(error.message);
    }

    await logEmail({
      emailType: "pending_confirmation",
      fromAddress: EMAIL_FROM,
      toAddress: student.email,
      subject,
      htmlContent: html,
      status: "sent",
      metadata: { resendId: resendData?.id },
    });
  } catch (err) {
    console.error("Failed to send pending confirmation:", err);
    throw err;
  }
}

/**
 * Send booking confirmed notification to student (T041)
 */
export async function sendBookingConfirmedToStudent(
  data: ConfirmationEmailData,
): Promise<void> {
  const { slot, professor, student, price } = data;

  const duration = Math.round(
    (new Date(slot.endTime).getTime() - new Date(slot.startTime).getTime()) /
      60000,
  );
  const dateStr = formatDateTime(slot.startTime, student.timezone);

  const provider = getMeetingProvider();
  const meetLink = slot.meetLink
    ? provider.getJoinUrl(
        slot.meetLink,
        `${student.firstName} ${student.lastName}`,
      )
    : null;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1f36; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 12px 12px 0 0; }
        .content { background: #ffffff; padding: 30px; border: 1px solid #e2e8f0; border-top: none; }
        .footer { background: #f7fafc; padding: 20px; text-align: center; font-size: 14px; color: #718096; border-radius: 0 0 12px 12px; border: 1px solid #e2e8f0; border-top: none; }
        .details { background: #f0fdf4; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #10b981; }
        .button { display: inline-block; background: #3b82f6; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 10px 5px; }
        h1 { margin: 0; font-size: 24px; }
        .emoji { font-size: 32px; margin-bottom: 10px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="emoji">✅</div>
          <h1>Class Confirmed!</h1>
        </div>
        <div class="content">
          <p>Hi ${student.firstName},</p>
          <p>Good news! ${professor.firstName} ${professor.lastName} has confirmed your class booking.</p>

          <div class="details">
            <p><strong>Professor:</strong> ${professor.firstName} ${professor.lastName}</p>
            <p><strong>Class Time:</strong> ${dateStr}</p>
            <p><strong>Duration:</strong> ${duration} minutes</p>
            ${price ? `<p><strong>Price:</strong> ${price} RSD</p>` : ""}
          </div>

          ${
            meetLink
              ? `
            <div style="text-align: center; margin: 30px 0;">
              <a href="${meetLink}" class="button">Join Video Class</a>
            </div>
          `
              : ""
          }
        </div>
        <div class="footer">
          <p>Spanish Class Platform</p>
          <p>See you in class!</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const subject = `✅ Class Confirmed - ${formatDateTime(slot.startTime, student.timezone)}`;

  try {
    const { data: resendData, error } = await resend.emails.send({
      from: EMAIL_FROM,
      to: student.email,
      subject,
      html,
    });

    if (error) {
      await logEmail({
        emailType: "booking_confirmed",
        fromAddress: EMAIL_FROM,
        toAddress: student.email,
        subject,
        htmlContent: html,
        status: "failed",
        error: error.message,
      });
      throw new Error(error.message);
    }

    await logEmail({
      emailType: "booking_confirmed",
      fromAddress: EMAIL_FROM,
      toAddress: student.email,
      subject,
      htmlContent: html,
      status: "sent",
      metadata: { resendId: resendData?.id },
    });
  } catch (err) {
    console.error("Failed to send booking confirmed email:", err);
    throw err;
  }
}

/**
 * Send booking rejection notification to student (T042)
 */
export async function sendBookingRejectionToStudent(
  data: ConfirmationEmailData,
): Promise<void> {
  const { slot, professor, student, reason } = data;

  const dateStr = formatDateTime(slot.startTime, student.timezone);

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1f36; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #6b7280 0%, #4b5563 100%); color: white; padding: 30px; text-align: center; border-radius: 12px 12px 0 0; }
        .content { background: #ffffff; padding: 30px; border: 1px solid #e2e8f0; border-top: none; }
        .footer { background: #f7fafc; padding: 20px; text-align: center; font-size: 14px; color: #718096; border-radius: 0 0 12px 12px; border: 1px solid #e2e8f0; border-top: none; }
        .details { background: #fef2f2; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #dc2626; }
        .button { display: inline-block; background: #3b82f6; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 10px 5px; }
        h1 { margin: 0; font-size: 24px; }
        .emoji { font-size: 32px; margin-bottom: 10px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="emoji">❌</div>
          <h1>Booking Request Declined</h1>
        </div>
        <div class="content">
          <p>Hi ${student.firstName},</p>
          <p>Unfortunately, ${professor.firstName} ${professor.lastName} is unable to accept your booking request at this time.</p>

          <div class="details">
            <p><strong>Professor:</strong> ${professor.firstName} ${professor.lastName}</p>
            <p><strong>Requested Time:</strong> ${dateStr}</p>
            ${reason ? `<p><strong>Reason:</strong> ${reason}</p>` : ""}
          </div>

          <div style="text-align: center; margin: 30px 0;">
            <a href="${FRONTEND_URL}/slots" class="button">Browse Available Slots</a>
          </div>

          <p style="text-align: center; color: #6b7280; font-size: 14px;">
            If you have questions, please contact support.
          </p>
        </div>
        <div class="footer">
          <p>Spanish Class Platform</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const subject = `Booking Request Declined - ${professor.firstName} ${professor.lastName}`;

  try {
    const { data: resendData, error } = await resend.emails.send({
      from: EMAIL_FROM,
      to: student.email,
      subject,
      html,
    });

    if (error) {
      await logEmail({
        emailType: "booking_rejected",
        fromAddress: EMAIL_FROM,
        toAddress: student.email,
        subject,
        htmlContent: html,
        status: "failed",
        error: error.message,
      });
      throw new Error(error.message);
    }

    await logEmail({
      emailType: "booking_rejected",
      fromAddress: EMAIL_FROM,
      toAddress: student.email,
      subject,
      htmlContent: html,
      status: "sent",
      metadata: { resendId: resendData?.id },
    });
  } catch (err) {
    console.error("Failed to send booking rejection email:", err);
    throw err;
  }
}

// ── P0 Auth Flows ──────────────────────────────────────────────────────────────

interface PasswordResetEmailData {
  email: string;
  firstName: string;
  resetToken: string;
}

export async function sendPasswordResetEmail(
  data: PasswordResetEmailData,
): Promise<void> {
  const { email, firstName, resetToken } = data;

  const resetUrl = `${FRONTEND_URL}/reset-password?token=${resetToken}`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1f36; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #1a1f36 0%, #2d3748 100%); color: white; padding: 30px; text-align: center; border-radius: 12px 12px 0 0; }
        .content { background: #ffffff; padding: 30px; border: 1px solid #e2e8f0; border-top: none; }
        .footer { background: #f7fafc; padding: 20px; text-align: center; font-size: 14px; color: #718096; border-radius: 0 0 12px 12px; border: 1px solid #e2e8f0; border-top: none; }
        .button { display: inline-block; background: #f5a623; color: #1a1f36; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 20px 0; }
        .warning { background: #fef2f2; border: 1px solid #fca5a5; padding: 15px; border-radius: 8px; margin: 20px 0; color: #991b1b; }
        h1 { margin: 0; font-size: 24px; }
        .emoji { font-size: 32px; margin-bottom: 10px; }
        .link-text { word-break: break-all; font-size: 12px; color: #718096; margin-top: 15px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="emoji">🔐</div>
          <h1>Reset Your Password</h1>
        </div>
        <div class="content">
          <p>Hi ${firstName},</p>
          <p>We received a request to reset your Spanish Class account password. Click the button below to choose a new password.</p>

          <div style="text-align: center;">
            <a href="${resetUrl}" class="button">Reset My Password</a>
          </div>

          <div class="warning">
            <strong>This link expires in 1 hour.</strong> If you did not request a password reset, you can safely ignore this email — your password will remain unchanged.
          </div>

          <p class="link-text">
            If the button doesn't work, copy and paste this link into your browser:<br>
            ${resetUrl}
          </p>
        </div>
        <div class="footer">
          <p>Spanish Class Platform</p>
          <p>This is an automated message. Please do not reply to this email.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  await logEmail({
    emailType: "password_reset",
    fromAddress: EMAIL_FROM,
    toAddress: email,
    subject: "Reset your password",
    htmlContent: html,
    status: "sent",
  });

  const { error } = await resend.emails.send({
    from: EMAIL_FROM,
    to: email,
    subject: "Reset your password — Spanish Class",
    html,
  });

  if (error) {
    await logEmail({
      emailType: "password_reset",
      fromAddress: EMAIL_FROM,
      toAddress: email,
      subject: "Reset your password",
      htmlContent: html,
      status: "failed",
      error: error.message,
    });
    throw new Error(`Failed to send password reset email: ${error.message}`);
  }
}

// ── No-show notification ───────────────────────────────────────────────────

interface NoShowEmailData {
  student: Pick<UserPublic, "email" | "firstName" | "lastName" | "timezone">;
  slot: Pick<AvailabilitySlot, "startTime" | "title">;
}

export async function sendNoShowNotificationToStudent(
  data: NoShowEmailData,
): Promise<void> {
  const { student, slot } = data;
  const classDate = formatDateTime(slot.startTime, student.timezone || "UTC");
  const classTitle = slot.title || "Spanish Class";

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1f36; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #1a1f36 0%, #2d3748 100%); color: white; padding: 30px; text-align: center; border-radius: 12px 12px 0 0; }
        .content { background: #fff; padding: 30px; border: 1px solid #e2e8f0; border-top: none; }
        .footer { background: #f7fafc; padding: 20px; text-align: center; font-size: 14px; color: #718096; border-radius: 0 0 12px 12px; border: 1px solid #e2e8f0; border-top: none; }
        .info-box { background: #fffbeb; border: 1px solid #fbbf24; padding: 15px; border-radius: 8px; margin: 20px 0; color: #92400e; }
        h1 { margin: 0; font-size: 24px; }
        .emoji { font-size: 32px; margin-bottom: 10px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="emoji">📋</div>
          <h1>Missed Class Notice</h1>
        </div>
        <div class="content">
          <p>Hi ${student.firstName},</p>
          <p>We noticed you missed your scheduled class:</p>
          <div class="info-box">
            <strong>${classTitle}</strong><br>
            ${classDate}
          </div>
          <p>If this was a mistake or you had an emergency, please reach out to your professor directly to discuss rescheduling.</p>
          <p>To avoid disruptions for other students, please remember to cancel at least the required number of hours before your class if you're unable to attend.</p>
        </div>
        <div class="footer">
          <p>Spanish Class Platform — We look forward to seeing you next time!</p>
        </div>
      </div>
    </body>
    </html>
  `;

  await logEmail({
    emailType: "no_show_notification",
    fromAddress: EMAIL_FROM,
    toAddress: student.email,
    subject: `Missed class: ${classTitle} — ${classDate}`,
    htmlContent: html,
    status: "sent",
  });

  const { error } = await resend.emails.send({
    from: EMAIL_FROM,
    to: student.email,
    subject: `Missed class: ${classTitle} — ${classDate}`,
    html,
  });

  if (error) {
    await logEmail({
      emailType: "no_show_notification",
      fromAddress: EMAIL_FROM,
      toAddress: student.email,
      subject: `Missed class: ${classTitle}`,
      htmlContent: html,
      status: "failed",
      error: error.message,
    });
  }
}

// ── Waitlist emails ────────────────────────────────────────────────────────────

interface WaitlistEmailData {
  student: Pick<UserPublic, "email" | "firstName" | "timezone">;
  slot: Pick<AvailabilitySlot, "startTime" | "endTime" | "title">;
  professor: Pick<UserPublic, "firstName" | "lastName" | "timezone">;
  position?: number;
}

export async function sendWaitlistConfirmationToStudent(
  data: WaitlistEmailData & { position: number },
): Promise<void> {
  const { student, slot, professor, position } = data;
  const classDate = formatDateTime(slot.startTime, student.timezone || professor.timezone);
  const classTitle = slot.title || "Spanish Class";

  const html = `
    <!DOCTYPE html><html><head><style>
      body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;line-height:1.6;color:#1a1f36}
      .container{max-width:600px;margin:0 auto;padding:20px}
      .header{background:linear-gradient(135deg,#1a1f36 0%,#2d3748 100%);color:white;padding:30px;text-align:center;border-radius:12px 12px 0 0}
      .content{background:#fff;padding:30px;border:1px solid #e2e8f0;border-top:none}
      .footer{background:#f7fafc;padding:20px;text-align:center;font-size:14px;color:#718096;border-radius:0 0 12px 12px;border:1px solid #e2e8f0;border-top:none}
      .badge{display:inline-block;background:#f0fdf4;border:1px solid #86efac;color:#166534;padding:8px 16px;border-radius:8px;font-size:18px;font-weight:700;margin:16px 0}
      h1{margin:0;font-size:24px}.emoji{font-size:32px;margin-bottom:10px}
    </style></head><body>
    <div class="container">
      <div class="header"><div class="emoji">📋</div><h1>You're on the Waitlist</h1></div>
      <div class="content">
        <p>Hi ${student.firstName},</p>
        <p><strong>${classTitle}</strong> on ${classDate} is currently full, but you've been added to the waitlist.</p>
        <div class="badge">Position #${position}</div>
        <p>If a spot opens up, you'll receive an automatic notification and a booking request will be sent to the professor for confirmation.</p>
        <p>You can remove yourself from the waitlist at any time from your bookings page.</p>
      </div>
      <div class="footer"><p>Spanish Class Platform</p></div>
    </div></body></html>`;

  await logEmail({ emailType: "waitlist_confirmation", fromAddress: EMAIL_FROM, toAddress: student.email, subject: `Waitlist confirmation: ${classTitle} (position #${position})`, htmlContent: html, status: "sent" });
  await resend.emails.send({ from: EMAIL_FROM, to: student.email, subject: `Waitlist confirmation: ${classTitle} (position #${position})`, html });
}

export async function sendWaitlistPromotionToStudent(data: WaitlistEmailData): Promise<void> {
  const { student, slot, professor } = data;
  const classDate = formatDateTime(slot.startTime, student.timezone || professor.timezone);
  const classTitle = slot.title || "Spanish Class";

  const html = `
    <!DOCTYPE html><html><head><style>
      body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;line-height:1.6;color:#1a1f36}
      .container{max-width:600px;margin:0 auto;padding:20px}
      .header{background:linear-gradient(135deg,#1a1f36 0%,#2d3748 100%);color:white;padding:30px;text-align:center;border-radius:12px 12px 0 0}
      .content{background:#fff;padding:30px;border:1px solid #e2e8f0;border-top:none}
      .footer{background:#f7fafc;padding:20px;text-align:center;font-size:14px;color:#718096;border-radius:0 0 12px 12px;border:1px solid #e2e8f0;border-top:none}
      .info-box{background:#f0fdf4;border:1px solid #86efac;padding:15px;border-radius:8px;margin:20px 0;color:#166534}
      h1{margin:0;font-size:24px}.emoji{font-size:32px;margin-bottom:10px}
    </style></head><body>
    <div class="container">
      <div class="header"><div class="emoji">🎉</div><h1>A Spot Opened Up!</h1></div>
      <div class="content">
        <p>Hi ${student.firstName},</p>
        <p>Great news — a spot opened up in <strong>${classTitle}</strong>.</p>
        <div class="info-box"><strong>${classTitle}</strong><br>${classDate}</div>
        <p>A booking request has been automatically sent to your professor for confirmation. You'll receive a confirmation email once the professor approves.</p>
      </div>
      <div class="footer"><p>Spanish Class Platform</p></div>
    </div></body></html>`;

  await logEmail({ emailType: "waitlist_promotion", fromAddress: EMAIL_FROM, toAddress: student.email, subject: `Spot opened: ${classTitle}`, htmlContent: html, status: "sent" });
  await resend.emails.send({ from: EMAIL_FROM, to: student.email, subject: `Good news — a spot opened up in ${classTitle}`, html });
}

// ── Auth Security Emails (A1, A7, A9, A10, A11) ───────────────────────────────

export async function sendPasswordChangedEmail(params: {
  email: string;
  firstName: string;
}): Promise<void> {
  const { email, firstName } = params;
  const subject = "Your password has been changed — Spanish Class";
  const html = `
    <!DOCTYPE html><html><head><style>
      body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;line-height:1.6;color:#1a1f36}
      .container{max-width:600px;margin:0 auto;padding:20px}
      .header{background:linear-gradient(135deg,#d97706 0%,#b45309 100%);color:white;padding:30px;text-align:center;border-radius:12px 12px 0 0}
      .content{background:#fff;padding:30px;border:1px solid #e2e8f0;border-top:none}
      .footer{background:#f7fafc;padding:20px;text-align:center;font-size:14px;color:#718096;border-radius:0 0 12px 12px;border:1px solid #e2e8f0;border-top:none}
      .warning-box{background:#fffbeb;border:1px solid #fbbf24;padding:15px;border-radius:8px;margin:20px 0;color:#92400e}
      .btn{display:inline-block;padding:12px 24px;background:#ef4444;color:white;text-decoration:none;border-radius:8px;font-weight:600;margin:16px 0}
      h1{margin:0;font-size:24px}.emoji{font-size:32px;margin-bottom:10px}
    </style></head><body>
    <div class="container">
      <div class="header"><div class="emoji">🔐</div><h1>Password Changed</h1></div>
      <div class="content">
        <p>Hi ${firstName},</p>
        <p>Your password was successfully changed.</p>
        <div class="warning-box">
          <strong>⚠️ Wasn't you?</strong><br>
          If you did not make this change, your account may be compromised. Reset your password immediately.
        </div>
        <a href="${FRONTEND_URL}/forgot-password" class="btn">Reset My Password</a>
        <p>If you did change your password, you can safely ignore this email.</p>
      </div>
      <div class="footer"><p>Spanish Class Platform</p></div>
    </div></body></html>
  `;

  await logEmail({ emailType: "password_changed", fromAddress: EMAIL_FROM, toAddress: email, subject, htmlContent: html, status: "sent" });
  const { error } = await resend.emails.send({ from: EMAIL_FROM, to: email, subject, html });
  if (error) {
    await logEmail({ emailType: "password_changed", fromAddress: EMAIL_FROM, toAddress: email, subject, htmlContent: html, status: "failed", error: error.message });
  }
}

export async function sendNewIpAlertEmail(params: {
  email: string;
  firstName: string;
  ip: string;
  timestamp: Date;
}): Promise<void> {
  const { email, firstName, ip, timestamp } = params;
  const subject = "New login from an unrecognized device — Spanish Class";
  const formattedTime = timestamp.toUTCString();
  const html = `
    <!DOCTYPE html><html><head><style>
      body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;line-height:1.6;color:#1a1f36}
      .container{max-width:600px;margin:0 auto;padding:20px}
      .header{background:linear-gradient(135deg,#dc2626 0%,#b91c1c 100%);color:white;padding:30px;text-align:center;border-radius:12px 12px 0 0}
      .content{background:#fff;padding:30px;border:1px solid #e2e8f0;border-top:none}
      .footer{background:#f7fafc;padding:20px;text-align:center;font-size:14px;color:#718096;border-radius:0 0 12px 12px;border:1px solid #e2e8f0;border-top:none}
      .info-box{background:#fef2f2;border:1px solid #fca5a5;padding:15px;border-radius:8px;margin:20px 0;color:#991b1b;font-family:monospace}
      .btn{display:inline-block;padding:12px 24px;background:#ef4444;color:white;text-decoration:none;border-radius:8px;font-weight:600;margin:16px 0}
      h1{margin:0;font-size:24px}.emoji{font-size:32px;margin-bottom:10px}
    </style></head><body>
    <div class="container">
      <div class="header"><div class="emoji">🚨</div><h1>Unrecognized Login</h1></div>
      <div class="content">
        <p>Hi ${firstName},</p>
        <p>A login to your admin account was detected from a new IP address:</p>
        <div class="info-box">
          IP Address: ${ip}<br>
          Time: ${formattedTime}
        </div>
        <p>If this was you, no action is needed — this IP address has been recorded.</p>
        <p>If this was <strong>not you</strong>, secure your account immediately:</p>
        <a href="${FRONTEND_URL}/forgot-password" class="btn">Secure My Account</a>
      </div>
      <div class="footer"><p>Spanish Class Platform</p></div>
    </div></body></html>
  `;

  await logEmail({ emailType: "new_ip_login", fromAddress: EMAIL_FROM, toAddress: email, subject, htmlContent: html, status: "sent" });
  const { error } = await resend.emails.send({ from: EMAIL_FROM, to: email, subject, html });
  if (error) {
    await logEmail({ emailType: "new_ip_login", fromAddress: EMAIL_FROM, toAddress: email, subject, htmlContent: html, status: "failed", error: error.message });
  }
}

export async function sendEmailChangeVerificationEmail(params: {
  newEmail: string;
  firstName: string;
  token: string;
}): Promise<void> {
  const { newEmail, firstName, token } = params;
  const verifyLink = `${FRONTEND_URL}/verify-email-change?token=${token}`;
  const subject = "Verify your new email address — Spanish Class";
  const html = `
    <!DOCTYPE html><html><head><style>
      body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;line-height:1.6;color:#1a1f36}
      .container{max-width:600px;margin:0 auto;padding:20px}
      .header{background:linear-gradient(135deg,#0d9488 0%,#0f766e 100%);color:white;padding:30px;text-align:center;border-radius:12px 12px 0 0}
      .content{background:#fff;padding:30px;border:1px solid #e2e8f0;border-top:none}
      .footer{background:#f7fafc;padding:20px;text-align:center;font-size:14px;color:#718096;border-radius:0 0 12px 12px;border:1px solid #e2e8f0;border-top:none}
      .btn{display:inline-block;padding:14px 28px;background:linear-gradient(135deg,#0d9488,#0f766e);color:white;text-decoration:none;border-radius:8px;font-weight:600;margin:20px 0}
      .expiry{color:#6b7280;font-size:14px;margin-top:16px}
      h1{margin:0;font-size:24px}.emoji{font-size:32px;margin-bottom:10px}
    </style></head><body>
    <div class="container">
      <div class="header"><div class="emoji">✉️</div><h1>Verify New Email</h1></div>
      <div class="content">
        <p>Hi ${firstName},</p>
        <p>You requested to change your email address. Click the button below to verify <strong>${newEmail}</strong> as your new email address:</p>
        <a href="${verifyLink}" class="btn">Verify New Email Address</a>
        <p class="expiry">⏱️ This link expires in 24 hours.</p>
        <p>If you did not request this change, you can safely ignore this email — your current email address will remain unchanged.</p>
      </div>
      <div class="footer"><p>Spanish Class Platform</p></div>
    </div></body></html>
  `;

  await logEmail({ emailType: "email_change_verification", fromAddress: EMAIL_FROM, toAddress: newEmail, subject, htmlContent: html, status: "sent" });
  const { error } = await resend.emails.send({ from: EMAIL_FROM, to: newEmail, subject, html });
  if (error) {
    await logEmail({ emailType: "email_change_verification", fromAddress: EMAIL_FROM, toAddress: newEmail, subject, htmlContent: html, status: "failed", error: error.message });
  }
}

export async function sendEmailChangedNotificationEmail(params: {
  oldEmail: string;
  firstName: string;
  newEmail: string;
}): Promise<void> {
  const { oldEmail, firstName, newEmail } = params;
  const subject = "Your email address has been updated — Spanish Class";
  const html = `
    <!DOCTYPE html><html><head><style>
      body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;line-height:1.6;color:#1a1f36}
      .container{max-width:600px;margin:0 auto;padding:20px}
      .header{background:linear-gradient(135deg,#2563eb 0%,#1d4ed8 100%);color:white;padding:30px;text-align:center;border-radius:12px 12px 0 0}
      .content{background:#fff;padding:30px;border:1px solid #e2e8f0;border-top:none}
      .footer{background:#f7fafc;padding:20px;text-align:center;font-size:14px;color:#718096;border-radius:0 0 12px 12px;border:1px solid #e2e8f0;border-top:none}
      .info-box{background:#eff6ff;border:1px solid #93c5fd;padding:15px;border-radius:8px;margin:20px 0;color:#1e40af}
      .warning-box{background:#fef2f2;border:1px solid #fca5a5;padding:15px;border-radius:8px;margin:20px 0;color:#991b1b}
      h1{margin:0;font-size:24px}.emoji{font-size:32px;margin-bottom:10px}
    </style></head><body>
    <div class="container">
      <div class="header"><div class="emoji">📧</div><h1>Email Address Updated</h1></div>
      <div class="content">
        <p>Hi ${firstName},</p>
        <p>Your account email address has been successfully updated:</p>
        <div class="info-box">
          <strong>New email:</strong> ${newEmail}
        </div>
        <div class="warning-box">
          <strong>⚠️ Wasn't you?</strong><br>
          If you did not make this change, contact support immediately at <a href="mailto:${PROFESSOR_EMAIL}">${PROFESSOR_EMAIL}</a>.
        </div>
        <p>This notification was sent to your previous email address (${oldEmail}) for security purposes.</p>
      </div>
      <div class="footer"><p>Spanish Class Platform</p></div>
    </div></body></html>
  `;

  await logEmail({ emailType: "email_changed_notification", fromAddress: EMAIL_FROM, toAddress: oldEmail, subject, htmlContent: html, status: "sent" });
  const { error } = await resend.emails.send({ from: EMAIL_FROM, to: oldEmail, subject, html });
  if (error) {
    await logEmail({ emailType: "email_changed_notification", fromAddress: EMAIL_FROM, toAddress: oldEmail, subject, htmlContent: html, status: "failed", error: error.message });
  }
}

export async function sendAccountDeletionEmail(params: {
  email: string;
  firstName: string;
}): Promise<void> {
  const { email, firstName } = params;
  const subject = "Your account has been deleted — Spanish Class";
  const html = `
    <!DOCTYPE html><html><head><style>
      body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;line-height:1.6;color:#1a1f36}
      .container{max-width:600px;margin:0 auto;padding:20px}
      .header{background:linear-gradient(135deg,#6b7280 0%,#4b5563 100%);color:white;padding:30px;text-align:center;border-radius:12px 12px 0 0}
      .content{background:#fff;padding:30px;border:1px solid #e2e8f0;border-top:none}
      .footer{background:#f7fafc;padding:20px;text-align:center;font-size:14px;color:#718096;border-radius:0 0 12px 12px;border:1px solid #e2e8f0;border-top:none}
      h1{margin:0;font-size:24px}.emoji{font-size:32px;margin-bottom:10px}
    </style></head><body>
    <div class="container">
      <div class="header"><div class="emoji">👋</div><h1>Account Deleted</h1></div>
      <div class="content">
        <p>Hi ${firstName},</p>
        <p>Your Spanish Class account has been successfully deleted as requested.</p>
        <p>Your booking history has been retained for legal and compliance purposes but you will no longer be able to log in.</p>
        <p>If you deleted your account by mistake or need assistance, please contact us at <a href="mailto:${PROFESSOR_EMAIL}">${PROFESSOR_EMAIL}</a>.</p>
      </div>
      <div class="footer"><p>Spanish Class Platform — Goodbye, and we hope to see you again someday!</p></div>
    </div></body></html>
  `;

  await logEmail({ emailType: "account_deletion", fromAddress: EMAIL_FROM, toAddress: email, subject, htmlContent: html, status: "sent" });
  const { error } = await resend.emails.send({ from: EMAIL_FROM, to: email, subject, html });
  if (error) {
    await logEmail({ emailType: "account_deletion", fromAddress: EMAIL_FROM, toAddress: email, subject, htmlContent: html, status: "failed", error: error.message });
  }
}

export async function sendWelcomeEmail(params: {
  email: string;
  firstName: string;
}): Promise<void> {
  const { email, firstName } = params;
  const subject = `Welcome to Spanish Class, ${firstName}! 🎉`;
  const html = `
    <!DOCTYPE html><html><head><style>
      body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;line-height:1.6;color:#1a1f36}
      .container{max-width:600px;margin:0 auto;padding:20px}
      .header{background:linear-gradient(135deg,#0d9488 0%,#ea580c 100%);color:white;padding:40px;text-align:center;border-radius:12px 12px 0 0}
      .content{background:#fff;padding:30px;border:1px solid #e2e8f0;border-top:none}
      .footer{background:#f7fafc;padding:20px;text-align:center;font-size:14px;color:#718096;border-radius:0 0 12px 12px;border:1px solid #e2e8f0;border-top:none}
      .btn{display:inline-block;padding:14px 28px;background:linear-gradient(135deg,#0d9488,#ea580c);color:white;text-decoration:none;border-radius:8px;font-weight:600;margin:20px 0}
      .steps{background:#f0fdf4;border:1px solid #86efac;padding:20px;border-radius:8px;margin:20px 0}
      .steps li{margin:8px 0;color:#166534}
      h1{margin:0;font-size:28px}.emoji{font-size:40px;margin-bottom:10px}
    </style></head><body>
    <div class="container">
      <div class="header"><div class="emoji">🇪🇸</div><h1>¡Bienvenido, ${firstName}!</h1></div>
      <div class="content">
        <p>Hi ${firstName},</p>
        <p>Your email is verified and your account is ready to go! Here's how to get started:</p>
        <div class="steps">
          <ul>
            <li>✅ Account verified — you're all set</li>
            <li>📅 Browse available class slots</li>
            <li>📝 Complete your student profile</li>
            <li>🎯 Book your first class!</li>
          </ul>
        </div>
        <a href="${FRONTEND_URL}/slots" class="btn">Browse Available Classes</a>
      </div>
      <div class="footer"><p>Spanish Class Platform — ¡Buena suerte con tu español!</p></div>
    </div></body></html>
  `;

  await logEmail({ emailType: "welcome", fromAddress: EMAIL_FROM, toAddress: email, subject, htmlContent: html, status: "sent" });
  const { error } = await resend.emails.send({ from: EMAIL_FROM, to: email, subject, html });
  if (error) {
    await logEmail({ emailType: "welcome", fromAddress: EMAIL_FROM, toAddress: email, subject, htmlContent: html, status: "failed", error: error.message });
  }
}

// ── Booking Expiry Emails (B1) ─────────────────────────────────────────────────

export async function sendBookingExpiredToStudent(
  data: Pick<ConfirmationEmailData, "slot" | "professor" | "student">,
): Promise<void> {
  const { slot, professor, student } = data;
  const dateStr = formatDateTime(slot.startTime, student.timezone);
  const classTitle = slot.title || "Spanish Class";
  const subject = `Your booking request has expired — ${classTitle}`;

  const html = `
    <!DOCTYPE html><html><head><style>
      body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1f36; }
      .container { max-width: 600px; margin: 0 auto; padding: 20px; }
      .header { background: linear-gradient(135deg, #d97706 0%, #b45309 100%); color: white; padding: 30px; text-align: center; border-radius: 12px 12px 0 0; }
      .content { background: #ffffff; padding: 30px; border: 1px solid #e2e8f0; border-top: none; }
      .footer { background: #f7fafc; padding: 20px; text-align: center; font-size: 14px; color: #718096; border-radius: 0 0 12px 12px; border: 1px solid #e2e8f0; border-top: none; }
      .details { background: #fffbeb; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b; }
      .button { display: inline-block; background: #3b82f6; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 10px 5px; }
      h1 { margin: 0; font-size: 24px; }
      .emoji { font-size: 32px; margin-bottom: 10px; }
    </style></head><body>
    <div class="container">
      <div class="header"><div class="emoji">⏰</div><h1>Booking Request Expired</h1></div>
      <div class="content">
        <p>Hi ${student.firstName},</p>
        <p>Unfortunately, your booking request for <strong>${classTitle}</strong> was not confirmed by ${professor.firstName} ${professor.lastName} within the 48-hour window and has now expired.</p>
        <div class="details">
          <p><strong>Professor:</strong> ${professor.firstName} ${professor.lastName}</p>
          <p><strong>Requested Time:</strong> ${dateStr}</p>
        </div>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${FRONTEND_URL}/dashboard/book" class="button">Browse Available Slots</a>
        </div>
        <p style="text-align: center; color: #6b7280; font-size: 14px;">
          You can book another slot at any time.
        </p>
      </div>
      <div class="footer"><p>Spanish Class Platform</p></div>
    </div></body></html>
  `;

  await logEmail({ emailType: "booking_expired_student", fromAddress: EMAIL_FROM, toAddress: student.email, subject, htmlContent: html, status: "sent" });
  const { error } = await resend.emails.send({ from: EMAIL_FROM, to: student.email, subject, html });
  if (error) {
    await logEmail({ emailType: "booking_expired_student", fromAddress: EMAIL_FROM, toAddress: student.email, subject, htmlContent: html, status: "failed", error: error.message });
  }
}

// ── Class-Start Reminder Emails (J3, J4) ──────────────────────────────────────

export async function sendClassReminderToStudent(params: {
  slot: AvailabilitySlot;
  professor: UserPublic;
  student: UserPublic;
  hoursUntil: 24 | 1;
}): Promise<void> {
  const { slot, professor, student, hoursUntil } = params;
  const classTitle = slot.title || "Spanish Class";
  const dateStr = formatDateTime(slot.startTime, student.timezone);
  const duration = Math.round(
    (new Date(slot.endTime).getTime() - new Date(slot.startTime).getTime()) / 60000,
  );
  const timeLabel = hoursUntil === 24 ? "24 hours" : "1 hour";
  const emailType = hoursUntil === 24 ? "class_reminder_24h" : "class_reminder_1h";
  const subject = `Your class starts in ${timeLabel} — ${classTitle}`;

  const html = `
    <!DOCTYPE html><html><head><style>
      body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1f36; }
      .container { max-width: 600px; margin: 0 auto; padding: 20px; }
      .header { background: linear-gradient(135deg, #0d9488 0%, #0f766e 100%); color: white; padding: 30px; text-align: center; border-radius: 12px 12px 0 0; }
      .content { background: #ffffff; padding: 30px; border: 1px solid #e2e8f0; border-top: none; }
      .footer { background: #f7fafc; padding: 20px; text-align: center; font-size: 14px; color: #718096; border-radius: 0 0 12px 12px; border: 1px solid #e2e8f0; border-top: none; }
      .details { background: #f0fdf4; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #0d9488; }
      .button { display: inline-block; background: linear-gradient(135deg, #0d9488, #0f766e); color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 10px 5px; }
      h1 { margin: 0; font-size: 24px; }
      .emoji { font-size: 32px; margin-bottom: 10px; }
    </style></head><body>
    <div class="container">
      <div class="header">
        <div class="emoji">${hoursUntil === 1 ? "⏱️" : "📅"}</div>
        <h1>Class Starting in ${timeLabel}!</h1>
      </div>
      <div class="content">
        <p>Hi ${student.firstName},</p>
        <p>Just a reminder — your Spanish class starts in <strong>${timeLabel}</strong>.</p>
        <div class="details">
          <p><strong>Class:</strong> ${classTitle}</p>
          <p><strong>Professor:</strong> ${professor.firstName} ${professor.lastName}</p>
          <p><strong>When:</strong> ${dateStr}</p>
          <p><strong>Duration:</strong> ${duration} minutes</p>
        </div>
        ${slot.meetLink ? `<div style="text-align: center; margin: 30px 0;"><a href="${slot.meetLink}" class="button">Join Class Now</a></div>` : ""}
        <p style="text-align: center; color: #6b7280; font-size: 14px;">
          You can also access your class from your <a href="${FRONTEND_URL}/dashboard/bookings">bookings page</a>.
        </p>
      </div>
      <div class="footer"><p>Spanish Class Platform — ¡Buena suerte!</p></div>
    </div></body></html>
  `;

  await logEmail({ emailType, fromAddress: EMAIL_FROM, toAddress: student.email, subject, htmlContent: html, status: "sent" });
  const { error } = await resend.emails.send({ from: EMAIL_FROM, to: student.email, subject, html });
  if (error) {
    await logEmail({ emailType, fromAddress: EMAIL_FROM, toAddress: student.email, subject, htmlContent: html, status: "failed", error: error.message });
  }
}

// ── Student Invitation Email ───────────────────────────────────────────────────

export async function sendStudentInvitationEmail(params: {
  email: string;
  professorFirstName: string;
  professorLastName: string;
  inviteLink: string;
  expiresAt: Date;
}): Promise<void> {
  const { email, professorFirstName, professorLastName, inviteLink, expiresAt } = params;
  const professorName = `${professorFirstName} ${professorLastName}`;
  const expiryStr = new Intl.DateTimeFormat("en-US", {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
    timeZone: "UTC", timeZoneName: "short",
  }).format(expiresAt);
  const subject = `${professorName} has invited you to Spanish Class`;

  const html = `
    <!DOCTYPE html><html><head><style>
      body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1f36; }
      .container { max-width: 600px; margin: 0 auto; padding: 20px; }
      .header { background: linear-gradient(135deg, #0d9488 0%, #ea580c 100%); color: white; padding: 40px; text-align: center; border-radius: 12px 12px 0 0; }
      .content { background: #ffffff; padding: 30px; border: 1px solid #e2e8f0; border-top: none; }
      .footer { background: #f7fafc; padding: 20px; text-align: center; font-size: 14px; color: #718096; border-radius: 0 0 12px 12px; border: 1px solid #e2e8f0; border-top: none; }
      .button { display: inline-block; background: linear-gradient(135deg, #0d9488, #ea580c); color: white; padding: 16px 32px; text-decoration: none; border-radius: 8px; font-weight: 700; font-size: 16px; margin: 20px 0; }
      .info-box { background: #f0fdf4; border: 1px solid #86efac; padding: 16px; border-radius: 8px; margin: 20px 0; color: #166534; }
      .expiry { color: #6b7280; font-size: 14px; margin-top: 16px; }
      h1 { margin: 0; font-size: 28px; }
      .emoji { font-size: 40px; margin-bottom: 10px; }
    </style></head><body>
    <div class="container">
      <div class="header">
        <div class="emoji">🇪🇸</div>
        <h1>You're Invited!</h1>
      </div>
      <div class="content">
        <p>Hello!</p>
        <p><strong>${professorName}</strong> has invited you to join Spanish Class — a platform for personalised Spanish language learning.</p>
        <div class="info-box">
          <p><strong>What you get:</strong></p>
          <p>✅ One-on-one and group Spanish classes with ${professorFirstName}</p>
          <p>✅ Flexible scheduling that fits your lifestyle</p>
          <p>✅ Live video sessions</p>
        </div>
        <div style="text-align: center;">
          <a href="${inviteLink}" class="button">Accept Invitation & Join</a>
        </div>
        <p class="expiry">⏰ This invitation expires on <strong>${expiryStr}</strong>.</p>
        <p style="color: #6b7280; font-size: 14px;">If you did not expect this invitation, you can safely ignore this email.</p>
      </div>
      <div class="footer"><p>Spanish Class Platform — ¡Hasta pronto!</p></div>
    </div></body></html>
  `;

  await logEmail({ emailType: "student_invitation", fromAddress: EMAIL_FROM, toAddress: email, subject, htmlContent: html, status: "sent" });
  const { error } = await resend.emails.send({ from: EMAIL_FROM, to: email, subject, html });
  if (error) {
    await logEmail({ emailType: "student_invitation", fromAddress: EMAIL_FROM, toAddress: email, subject, htmlContent: html, status: "failed", error: error.message });
  }
}
