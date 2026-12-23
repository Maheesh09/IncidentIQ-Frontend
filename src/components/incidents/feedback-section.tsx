import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { SectionCard } from "@/components/section-card";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { hasStatus } from "@/lib/api";
import type { Hypothesis, RcaReport, SubmittedFeedback } from "@/lib/api-models";
import { getErrorMessage } from "@/lib/error-message";

import { feedbackSchema, NONE_OF_THESE, toFeedback, type FeedbackValues } from "./feedback-schema";
import { useSubmitFeedback } from "./use-incident";

function Choice({ value, label }: Readonly<{ value: string; label: string }>) {
  return (
    <FormItem className="flex items-start gap-space-sm space-y-0">
      <FormControl>
        <RadioGroupItem value={value} className="mt-0.5" />
      </FormControl>
      <FormLabel className="wrap-anywhere font-normal text-on-surface">{label}</FormLabel>
    </FormItem>
  );
}

type FeedbackFormProps = Readonly<{ incidentId: string; hypotheses: readonly Hypothesis[] }>;

function FeedbackForm({ incidentId, hypotheses }: FeedbackFormProps) {
  const { error, isPending, mutate } = useSubmitFeedback(incidentId);
  const form = useForm<FeedbackValues>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: { choice: "", actualCause: "" },
  });
  const isNoneChosen = form.watch("choice") === NONE_OF_THESE;

  return (
    <Form {...form}>
      <form
        noValidate
        onSubmit={form.handleSubmit((values) => mutate(toFeedback(values)))}
        className="flex flex-col gap-space-md"
      >
        <FormField
          control={form.control}
          name="choice"
          render={({ field }) => (
            <FormItem>
              <RadioGroup
                aria-label="Real cause"
                value={field.value}
                onValueChange={field.onChange}
                className="gap-space-sm"
              >
                {hypotheses.map(({ rank, root_cause }) => (
                  <Choice key={rank} value={String(rank)} label={root_cause} />
                ))}
                <Choice value={NONE_OF_THESE} label="None of these" />
              </RadioGroup>
              <FormMessage />
            </FormItem>
          )}
        />
        {isNoneChosen && (
          <FormField
            control={form.control}
            name="actualCause"
            render={({ field }) => (
              <FormItem>
                <FormLabel>What was the real cause?</FormLabel>
                <FormControl>
                  <Textarea {...field} className="bg-surface-container-lowest" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
        {error && !hasStatus(error, 409) && (
          <p role="alert" className="font-body-sm text-body-sm text-error">
            {getErrorMessage(error)}
          </p>
        )}
        <Button type="submit" className="w-fit" disabled={isPending}>
          {isPending ? "Sending…" : "Send feedback"}
        </Button>
      </form>
    </Form>
  );
}

type FeedbackSummaryProps = Readonly<{
  feedback: SubmittedFeedback;
  hypotheses: readonly Hypothesis[];
}>;

function FeedbackSummary({ feedback, hypotheses }: FeedbackSummaryProps) {
  const { hypothesis_rank, verdict, actual_cause } = feedback;
  const confirmed = hypotheses.find(({ rank }) => rank === hypothesis_rank);

  return (
    <p className="whitespace-pre-line wrap-anywhere font-body-base text-body-base text-on-surface">
      {verdict === "confirmed" ? confirmed?.root_cause : actual_cause}
    </p>
  );
}

export function FeedbackSection({ report }: Readonly<{ report: RcaReport }>) {
  const { feedback, incident_id, root_causes } = report;

  if (!feedback) {
    return (
      <SectionCard
        title="Was the analysis right?"
        description="Tell us once the incident is resolved. You can answer once per incident."
      >
        <FeedbackForm incidentId={incident_id} hypotheses={root_causes} />
      </SectionCard>
    );
  }
  return (
    <SectionCard
      title="Real cause"
      description="Your team's feedback on this analysis."
      status={
        feedback.verdict === "confirmed" ? (
          <StatusBadge tone="success">Analysis confirmed</StatusBadge>
        ) : (
          <StatusBadge tone="neutral">Analysis was wrong</StatusBadge>
        )
      }
    >
      <FeedbackSummary feedback={feedback} hypotheses={root_causes} />
    </SectionCard>
  );
}
