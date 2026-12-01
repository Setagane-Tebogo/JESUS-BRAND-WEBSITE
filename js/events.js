const escEvent = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character],
  );

function featuredEventCard() {
  return `
    <article class="event-card featured-event-card">
      <img
        src="assets/Upcoming%20events/upcoming-event.png"
        alt="GO-OUTREACH event poster"
        loading="eager"
      >
      <div class="event-card-body">
        <p class="eyebrow">JESUS BRAND × TERC PRESENTS · MARK 16:15</p>
        <h3>GO-OUTREACH</h3>
        <dl class="featured-event-details">
          <div>
            <dt>Date and time</dt>
            <dd>
              <time datetime="2026-12-12">12 December 2026</time>
              <span>1:00 PM</span>
            </dd>
          </div>
          <div>
            <dt>Location</dt>
            <dd>High School Sports Ground, Zone R, Lebowakgomo</dd>
          </div>
        </dl>
        <p class="featured-event-transport">
          Transport is available from Turfloop and Polokwane for R100 return.
        </p>
        <p class="featured-event-guests">
          <strong>Featured guests:</strong> Reabetswe Moloto, Prophetess Moropa,
          Br. Paradise, Thee Vocalist and Min. Sindi.
        </p>
        <a class="button button-gold" href="tel:+27657303347">
          Enquire: 065 730 3347
        </a>
      </div>
    </article>
  `;
}

function featuredPastEventCard() {
  return `
    <article class="event-card featured-event-card">
      <img
        src="assets/Upcoming%20events/Past-Event.png"
        alt="GO-OUTREACH past event poster"
        loading="lazy"
      >
      <div class="event-card-body">
        <p class="eyebrow">PAST GATHERING · MARK 16:15</p>
        <h3>GO-OUTREACH</h3>
        <dl class="featured-event-details">
          <div>
            <dt>Date and time</dt>
            <dd>
              <time datetime="2026-06-13">Saturday, 13 June 2026</time>
              <span>1:00 PM until late</span>
            </dd>
          </div>
          <div>
            <dt>Venue</dt>
            <dd>Paledi Mall, Turfloop</dd>
          </div>
        </dl>
        <p class="featured-event-guests">
          <strong>Featured guests:</strong> Retang, Sadi Manamela, Thee
          Vocalist and Reabetswe Moloto.
        </p>
        <p class="featured-event-transport">
          Event enquiries: <a href="tel:+27837131484">083 713 1484</a>
        </p>
      </div>
    </article>
  `;
}

async function eventsPage() {
  const upcoming = document.querySelector("#upcoming-events");
  const past = document.querySelector("#past-events");

  upcoming.innerHTML = featuredEventCard();

  try {
    const response = await fetch("php/get_events.php?include_past=1");
    if (!response.ok) throw new Error("Unable to load events");

    const data = await response.json();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const events = (data.events || []).filter(
      (event) =>
        !String(event.title ?? "")
          .toLowerCase()
          .includes("go-outreach"),
    );
    const upcomingEvents = events.filter(
      (event) => new Date(`${event.event_date}T00:00:00`) >= today,
    );
    const pastEvents = events.filter(
      (event) => new Date(`${event.event_date}T00:00:00`) < today,
    );

    upcoming.innerHTML =
      featuredEventCard() + eventCards(upcomingEvents);
    past.innerHTML = featuredPastEventCard() + eventCards(pastEvents, true);

    const eventsById = new Map(
      events.map((event) => [String(event.id), event]),
    );
    document.querySelectorAll("[data-event]").forEach((card) => {
      card.addEventListener("click", () => {
        const event = eventsById.get(card.dataset.event);
        if (event) showEvent(event);
      });
    });
  } catch (error) {
    console.error(error);
    upcoming.innerHTML = featuredEventCard();
    past.innerHTML = featuredPastEventCard();
  }
}

function eventCards(items, isPast = false) {
  return items
    .map(
      (event) => `
        <article
          class="event-card ${isPast ? "past" : ""}"
          data-event="${escEvent(event.id)}"
          tabindex="0"
        >
          <img
            src="${escEvent(event.poster || "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=800&q=75")}"
            alt="${escEvent(event.title)}"
            loading="lazy"
          >
          <div class="event-card-body">
            <span class="event-date">
              ${escEvent(
                new Date(`${event.event_date}T00:00:00`).toLocaleDateString(
                  "en-ZA",
                  {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  },
                ),
              )}
            </span>
            <h3>${escEvent(event.title)}</h3>
            <p>
              ${escEvent(event.venue)}${
                event.city ? ` · ${escEvent(event.city)}` : ""
              }
            </p>
          </div>
        </article>
      `,
    )
    .join("");
}

function showEvent(event) {
  const modal = document.querySelector("#event-detail");
  const ticketLink = event.ticket_url
    ? `<a class="button button-gold" href="${escEvent(event.ticket_url)}" target="_blank" rel="noopener">Ticket information ↗</a>`
    : "";

  modal.innerHTML = `
    <div class="event-detail-inner">
      <button aria-label="Close">×</button>
      <img src="${escEvent(event.poster || "")}" alt="${escEvent(event.title)}">
      <span class="event-date">
        ${escEvent(event.event_date)}${
          event.event_time ? ` · ${escEvent(event.event_time)}` : ""
        }
      </span>
      <h2>${escEvent(event.title)}</h2>
      <p>
        ${escEvent(event.venue)}${
          event.city ? ` · ${escEvent(event.city)}` : ""
        }
      </p>
      <p>${escEvent(event.description)}</p>
      ${ticketLink}
    </div>
  `;
  modal.hidden = false;
  modal.querySelector("button").onclick = () => (modal.hidden = true);
  modal.onclick = (clickEvent) => {
    if (clickEvent.target === modal) modal.hidden = true;
  };
  modal.querySelector("button").focus();
}

document.addEventListener("DOMContentLoaded", eventsPage);
