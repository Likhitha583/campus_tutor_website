console.log("requests.js loaded");

// === GENERIC MEET LINK ===
const GENERIC_MEET_LINK = "https://meet.google.com/vyh-hggt-dmy";

auth.onAuthStateChanged(async user => {
  if (!user) {
    window.location.href = "index.html";
    return;
  }

  const list = document.getElementById("requestList");
  list.innerHTML = "";

  // =================== Requests where I am the mentor ===================
  const mentorSnapshot = await db
    .collection("sessionRequests")
    .where("mentorId", "==", user.uid)
    .get();

  let mentorHTML = `<h3>Requests sent to me (as Mentor)</h3>`;
  if (mentorSnapshot.empty) {
    mentorHTML += "<p>No requests received</p>";
  } else {
    mentorSnapshot.docs.forEach(doc => {
      const r = doc.data();
      let statusHTML = "";

      // Pending → Accept / Decline
      if (r.status === "pending") {
        statusHTML = `
          <div class="btn-row">
            <button class="accept" onclick="acceptRequest('${doc.id}')">Accept</button>
            <button class="reject" onclick="declineRequest('${doc.id}')">Decline</button>
          </div>
        `;
      }

      // Accepted → show Join Session button
      if (r.status === "accepted") {
        statusHTML = `
          <button class="accept" onclick="window.open('${GENERIC_MEET_LINK}', '_blank')">
            ✅ Join Session
          </button>
        `;
      }

      // Declined → show Declined
      if (r.status === "declined") {
        statusHTML = `<p style="color:#ff9a9a;">❌ Request Declined</p>`;
      }

      // Delete button always
      statusHTML += `<button class="reject" onclick="deleteRequest('${doc.id}')">Delete</button>`;

      mentorHTML += `
        <div class="request-card">
          <p><b>${r.learnerEmail}</b> wants help with <b>${r.skillRequested}</b></p>
          ${statusHTML}
        </div>
      `;
    });
  }

  // =================== Requests I sent to others ===================
  const learnerSnapshot = await db
    .collection("sessionRequests")
    .where("learnerEmail", "==", user.email)
    .get();

  let learnerHTML = `<h3>Requests I sent to others (as Learner)</h3>`;
  if (learnerSnapshot.empty) {
    learnerHTML += "<p>No requests sent</p>";
  } else {
    learnerSnapshot.docs.forEach(doc => {
      const r = doc.data();
      let statusHTML = "";

      // Pending → only show status
      if (r.status === "pending") {
        statusHTML = `<p style="color:#ffc107;">⏳ Pending</p>`;
      }

      // Accepted → show Join Session button
      if (r.status === "accepted") {
        statusHTML = `
          <button class="accept" onclick="window.open('${GENERIC_MEET_LINK}', '_blank')">
            ✅ Join Session
          </button>
        `;
      }

      // Declined → show Declined
      if (r.status === "declined") {
        statusHTML = `<p style="color:#ff9a9a;">❌ Request Declined</p>`;
      }

      // Delete button always
      statusHTML += `<button class="reject" onclick="deleteRequest('${doc.id}')">Delete</button>`;

      learnerHTML += `
        <div class="request-card">
          <p>Request sent to <b>${r.mentorEmail}</b> for <b>${r.skillRequested}</b></p>
          ${statusHTML}
        </div>
      `;
    });
  }

  // Add both sections
  list.innerHTML = mentorHTML + "<hr>" + learnerHTML;
});

/* ================= ACCEPT ================= */
function acceptRequest(requestId) {
  db.collection("sessionRequests").doc(requestId).update({
    status: "accepted"
  })
  .then(() => {
    alert("✅ Request accepted. 'Join Session' is now available for both users.");
    location.reload();
  })
  .catch(err => {
    console.error(err);
    alert("Failed to accept request");
  });
}

/* ================= DECLINE ================= */
function declineRequest(requestId) {
  if (!confirm("Are you sure you want to decline this request?")) return;

  db.collection("sessionRequests").doc(requestId).update({
    status: "declined"
  })
  .then(() => {
    alert("❌ Request declined");
    location.reload();
  })
  .catch(err => {
    console.error(err);
    alert("Error declining request");
  });
}

/* ================= DELETE ================= */
function deleteRequest(requestId) {
  if (!confirm("Are you sure you want to delete this request?")) return;

  db.collection("sessionRequests").doc(requestId).delete()
    .then(() => {
      alert("🗑️ Request deleted successfully");
      location.reload();
    })
    .catch(err => {
      console.error(err);
      alert("Error deleting request");
    });
}
