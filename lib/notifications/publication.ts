export function getPublicationFields(scheduledFor: string | null) {
  const now = new Date();
  const shouldSchedule = Boolean(
    scheduledFor && Date.parse(scheduledFor) > now.getTime(),
  );

  return {
    status: shouldSchedule ? ("scheduled" as const) : ("published" as const),
    published_at: shouldSchedule ? null : now.toISOString(),
  };
}
