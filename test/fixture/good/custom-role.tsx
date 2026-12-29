// Własny prop `role` komponentu to nie rola ARIA.
function PersonRow({ role }: { role: string }) {
  return <span>{role}</span>;
}

export function Crew() {
  return <PersonRow role="crew" />;
}
