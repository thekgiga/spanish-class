import type { ServiceId } from '../config/services.config';
import type { ConsultationGoal, ConsultationIntensity } from '../config/consultation.config';

/* Payload — same shape as the legacy MultiStepConsultationForm (marketing/consultation). */
export interface ConsultationFormData {
  goals: ConsultationGoal[];
  service: ServiceId;
  intensity: ConsultationIntensity;
  name: string;
  email: string;
  message: string;
  consent: boolean;
}

/**
 * Default submission adapter — unchanged from the legacy form: there is no
 * backend endpoint yet (the legacy comment: "real POST /api/contact plugs in
 * here later with zero UI change"). Pass `onSubmit` to wire a real call.
 */
export async function submitConsultation(_data: ConsultationFormData): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 1500));
}
