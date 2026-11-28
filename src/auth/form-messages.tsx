/** Live regions: present from the first render so screen readers announce later changes. */
export function FormMessages({ error, status }: { error?: string; status?: string }) {
  return (
    <>
      <div role="alert">{error ? <p className="text-destructive text-base">{error}</p> : null}</div>
      <output className="block">{status ? <p className="text-base">{status}</p> : null}</output>
    </>
  );
}
