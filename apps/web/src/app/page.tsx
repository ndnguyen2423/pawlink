export default function Home() {
  return (
    <main className="shell">
      <section className="welcome" aria-labelledby="welcome-title">
        <p className="eyebrow">PAWLINK · TEAM WORKSPACE</p>
        <h1 id="welcome-title">The application scaffold is ready.</h1>
        <p className="description">
          PawLink feature work starts from reviewed specifications and stays
          within the owning domain module.
        </p>
        <p className="status" role="status">
          <span aria-hidden="true" /> Development workspace online
        </p>
      </section>
    </main>
  );
}
