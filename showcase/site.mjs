try {
  const response = await fetch(new URL("./milestone.json", import.meta.url));
  if (!response.ok) throw new Error("Milestone metadata unavailable");
  const milestone = await response.json();
  const values = {
    "native-version": milestone.nativeVersion,
    updated: new Date(`${milestone.updated}T00:00:00Z`).toLocaleDateString(
      "en-GB",
      { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" },
    ),
    "source-commit": milestone.sourceCommit.slice(0, 7),
    "current-work": milestone.currentWork,
  };
  for (const [key, value] of Object.entries(values)) {
    document.querySelectorAll(`[data-${key}]`).forEach((element) => {
      element.textContent = value;
    });
  }
} catch {
  // The initial HTML retains an explicitly pinned, readable milestone without JS/network.
}
