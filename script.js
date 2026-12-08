
/* CREATEORA: CONTINUOUS SECTION-BASED TRANSFORMATION */

const journeyStages = [
  {
    section: "home",
    object: "object-flower"
  },
  {
    section: "categories",
    object: "object-earrings"
  },
  {
    section: "shop",
    object: "object-bangle"
  },
  {
    section: "our-story",
    object: "object-necklace"
  }
];

function updateJourney() {
  const journey = document.querySelector(".journey-sticky");
  if (!journey) return;

  const scrollPosition = window.scrollY + window.innerHeight * 0.45;

  let activeStage = journeyStages[0];
  let activeSection = document.getElementById("home");

  for (const stage of journeyStages) {
    const section = document.getElementById(stage.section);
    if (!section) continue;

    if (scrollPosition >= section.offsetTop) {
      activeStage = stage;
      activeSection = section;
    }
  }

  document.querySelectorAll(".journey-object").forEach(object => {
    object.classList.toggle(
      "active",
      object.classList.contains(activeStage.object)
    );
  });

  if (activeSection) {
    const rect = activeSection.getBoundingClientRect();
    const sectionProgress = Math.max(
      0,
      Math.min(1, (window.innerHeight * 0.8 - rect.top) / (rect.height + window.innerHeight * 0.6))
    );

    const topPosition = 12 + sectionProgress * 62;
    journey.style.top = `${topPosition}vh`;
  }
}

let journeyFrame = null;

window.addEventListener("scroll", () => {
  if (journeyFrame !== null) return;

  journeyFrame = requestAnimationFrame(() => {
    updateJourney();
    journeyFrame = null;
  });
}, { passive: true });

window.addEventListener("resize", updateJourney);
updateJourney();
