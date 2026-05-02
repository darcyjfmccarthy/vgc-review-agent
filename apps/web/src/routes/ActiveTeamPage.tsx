import { SectionCard } from "../components/SectionCard";
import { useApiInfo } from "../features/useApiInfo";

export function ActiveTeamPage() {
  const api = useApiInfo();

  return (
    <SectionCard
      title="Active Team"
      description="This screen will manage the saved active team and team parsing workflow."
    >
      <p>Backend status: {api.status}</p>
      <p>Next step: connect active team ingest and team display.</p>
    </SectionCard>
  );
}
