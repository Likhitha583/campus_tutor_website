console.log("profileUI.js loaded");

document.addEventListener("DOMContentLoaded", () => {

  /* ===================== GLOBAL LIGHT BLUE THEME ===================== */
  const style = document.createElement("style");
  style.innerHTML = `
    /* ===== UNIVERSAL PROFILE BOX ===== */
    .profile-box {
        background: linear-gradient(135deg, #e6f8ff, #cfefff);
        border-radius: 22px;
        padding: 26px;
        box-shadow:
            0 0 0 2px rgba(0,160,220,0.25),
            0 20px 40px rgba(0,90,140,0.25);
        color: #08344f;
        width: 100%;
        box-sizing: border-box;
    }

    .profile-box h2,
    .profile-box h3,
    .profile-box h4 {
        color: #005f8f;
    }

    /* ===== EDIT PROFILE INPUTS ===== */
    .profile-box label {
        font-weight: 600;
        color: #006aa3;
    }

    .profile-box input,
    .profile-box textarea {
        width: 100%;
        margin-top: 6px;
        padding: 10px 12px;
        border-radius: 12px;
        border: 1px solid rgba(0,140,220,0.3);
        background: rgba(255,255,255,0.9);
        color: #08344f;
        outline: none;
    }

    .profile-box input:focus,
    .profile-box textarea:focus {
        border-color: #4bb7ff;
        box-shadow: 0 0 0 3px rgba(75,183,255,0.35);
    }

    /* ===== SAVE BUTTON ===== */
    .save-btn {
        margin-top: 16px;
        padding: 12px;
        width: 100%;
        border-radius: 14px;
        border: none;
        font-weight: bold;
        color: white;
        cursor: pointer;
        background: linear-gradient(135deg,#4bb7ff,#0077b6);
        box-shadow: 0 12px 25px rgba(0,140,220,0.4);
        transition: 0.3s ease;
    }

    .save-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 18px 35px rgba(0,140,220,0.55);
    }

    /* ===== PROFILE PREVIEW ===== */
    .profile-header {
        text-align: center;
        margin-bottom: 20px;
        padding-bottom: 14px;
        border-bottom: 1px dashed rgba(0,120,180,0.35);
    }

    .avatar {
        width: 72px;
        height: 72px;
        border-radius: 50%;
        background: linear-gradient(135deg,#8ad7ff,#4bb7ff);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 32px;
        color: #fff;
        margin: 0 auto 10px;
        box-shadow: 0 10px 20px rgba(0,140,220,0.4);
    }

    .profile-section {
        margin-bottom: 16px;
        background: rgba(255,255,255,0.65);
        padding: 14px;
        border-radius: 14px;
        box-shadow: inset 0 0 0 1px rgba(0,140,220,0.15);
    }

    .skills {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
    }

    .skill-badge {
        background: linear-gradient(135deg,#7fd3ff,#4db8ff);
        color: #fff;
        padding: 6px 14px;
        border-radius: 20px;
        font-size: 12px;
        box-shadow: 0 6px 12px rgba(0,140,220,0.35);
    }

    .time-chip {
        background: linear-gradient(135deg,#9be7d7,#43cea2);
        color: #064c3a;
        padding: 6px 14px;
        border-radius: 18px;
        font-size: 12px;
        display: inline-block;
        margin: 4px 6px 0 0;
    }

    .empty-msg {
        text-align: center;
        font-size: 14px;
        opacity: 0.85;
    }
  `;
  document.head.appendChild(style);

  /* ===================== PROFILE PREVIEW LOGIC ===================== */
  const profileContent = document.getElementById("profileContent");
  if (!profileContent) return;

  firebase.auth().onAuthStateChanged((user) => {
    if (!user) return;

    const db = firebase.firestore();

    db.collection("users").doc(user.uid).get()
      .then(doc => {

        /* ===== ALWAYS RENDER INSIDE BOX ===== */
        if (!doc.exists) {
          profileContent.innerHTML = `
            <div class="profile-box">
              <h3> 👩‍💻Create Your Profile</h3>
              <p class="empty-msg">
                Fill the edit profile form to see your preview here.
              </p>
            </div>
          `;
          return;
        }

        const data = doc.data();

        profileContent.innerHTML = `
          <div class="profile-box">

            <div class="profile-header">
              <div class="avatar">👤</div>
              <h3>${data.name || "Unnamed User"}</h3>
              <div>${data.email || ""}</div>
            </div>

            <div class="profile-section">
              <h4>🛠 Skills</h4>
              <div class="skills">
                ${(data.skills || []).length
                  ? data.skills.map(s => `<span class="skill-badge">${s}</span>`).join("")
                  : "—"}
              </div>
            </div>

            <div class="profile-section">
              <h4>📍 Location</h4>
              <div class="skills">${data.location ||  "—"}</div>
            </div>

            <div class="profile-section">
              <h4>⏰ Timings</h4>
              ${(data.timings || []).length
                ? data.timings.map(t => `<span class="time-chip">${t.start} – ${t.end}</span>`).join("")
                : "—"}
            </div>

            <div class="profile-section">
              <h4>📝 About</h4>
              <p>${data.about || "—"}</p>
            </div>

          </div>
        `;
      })
      .catch(err => {
        console.error(err);
        profileContent.innerHTML = `
          <div class="profile-box">
            <p>Error loading profile</p>
          </div>
        `;
      });
  });

});
