console.log("search.js loaded");

const searchBtn = document.getElementById("searchBtn");
const skillInput = document.getElementById("skillInput");
const resultsDiv = document.getElementById("results");

searchBtn.addEventListener("click", async () => {
  const skill = skillInput.value.trim();
  if (!skill) {
    alert("Enter a skill");
    return;
  }

  resultsDiv.innerHTML = "🔄 Searching...";

  const currentUser = auth.currentUser;
  if (!currentUser) {
    alert("Please login first");
    return;
  }

  try {
    const snapshot = await db
      .collection("users")
      .where("skills", "array-contains", skill)
      .get();

    resultsDiv.innerHTML = "";

    if (snapshot.empty) {
      resultsDiv.innerHTML = "<p>No tutors found</p>";
      return;
    }

    snapshot.forEach(doc => {
      // ❌ Don't show self as mentor
      if (doc.id !== currentUser.uid) {
        createTutorCard(doc.id, doc.data(), currentUser);
      }
    });

  } catch (err) {
    console.error(err);
    resultsDiv.innerHTML = "❌ Error fetching tutors";
  }
});

function createTutorCard(mentorId, user, currentUser) {
  const card = document.createElement("div");
  card.className = "tutor-card";

  let skillsHTML = "";
  user.skills.forEach(s => {
    skillsHTML += `<span class="skill-tag">${s}</span>`;
  });

  card.innerHTML = `
    <h3>${user.name}</h3>
    ${skillsHTML}
    <div class="tutor-info">📍 ${user.location}</div>
    <button class="request-btn">Request Session</button>
  `;

  const btn = card.querySelector(".request-btn");

  btn.addEventListener("click", async () => {
    try {
      await db.collection("sessionRequests").add({
        mentorId: mentorId,
        mentorEmail: user.email,
        learnerId: currentUser.uid,
        learnerEmail: currentUser.email,
        skillRequested: skillInput.value,
        status: "pending",
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });

      alert("✅ Session request sent!");
    } catch (e) {
      console.error(e);
      alert("❌ Failed to send request");
    }
  });

  resultsDiv.appendChild(card);
}
