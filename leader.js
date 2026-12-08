import { gate, logout } from "./auth.js";
const A = document.querySelector("#app");
const TOOLS = [
  ["\u{1F4CA}", "Dashboard", "All the main numbers: members, posts, reports, people supported and money, with daily, monthly and yearly registrations.", "admin-dashboard.html", "Open Dashboard"],
  ["\u{1F465}", "Members", "See new members, approve or suspend them, view their documents, delete records and message all members by email.", "admin-members.html", "Open Members"],
  ["\u{1F393}", "Course certificates", "See, search and delete certificates from the free course.", "admin.html", "Open Certificates"],
  ["\u{1F4F0}", "Posts", "Add support stories, events and awards with photos or YouTube videos. They show on the home page.", "admin-posts.html", "Open Posts"],
  ["\u{1F4B0}", "Money records", "Record money received and spent, explain it, and set the bank or wallet details shown on the home page.", "admin-finance.html", "Open Money records"],
  ["\u{1F91D}", "Partners", "Add partner organisations with their logo and name.", "admin-partners.html", "Open Partners"],
  ["\u{1F381}", "Donors", "See donors, record what each person gave, record how it was used with photos or videos, and copy their private link.", "admin-donors.html", "Open Donors"],
  ["\u{1F4E8}", "Member reports", "Read reports that members send, give advice, mark them as seen and call the admin of another region.", "admin-reports.html", "Open Reports"],
  ["\u{1F4DE}", "Offices and phone numbers", "Add the phone and WhatsApp numbers members use to call each country or state office, and set your own region.", "admin-offices.html", "Open Offices"],
  ["\u{1F3E2}", "Organisation codes", "Make one-time codes for partner organisations so they can see our totals. Each code works once.", "admin-orgs.html", "Open Organisation codes"],
  ["\u{1F396}\uFE0F", "Positions", "Give a member another position, take one away, hand a position to someone else, or record a death. The ID card and certificate update.", "admin-positions.html", "Open Positions"],
  ["\u{1F511}", "Admin accounts", "First-time setup only. Creates the admin logins.", "setup.html", "Open Setup"]
];
gate(A, () => {
  A.innerHTML = `<h1>Leader guide</h1><p>Your admin tools. Choose one.</p>${TOOLS.map(t => `<div class="rq g"><b>${t[0]} ${t[1]}</b><p>${t[2]}</p><a class="btn" href="${t[3]}">${t[4]}</a></div>`).join("")}<button id="lo">Log out</button>`;
  A.querySelector("#lo").onclick = logout;
});
