console.log("app.js loaded");

document.addEventListener("DOMContentLoaded", () => {

 window.loginWithGoogle = () => {
  console.log("Login button clicked"); // 🔹 Check if button triggers
  const provider = new firebase.auth.GoogleAuthProvider();

  auth.signInWithPopup(provider)
    .then((result) => {
      const user = result.user;
      console.log("User logged in:", user);
      if (user.email.endsWith("@svecw.edu.in")) {
        window.location.href = "dashboard.html";
      } else {
        document.getElementById("message").innerText =
          "❌ Invalid email. Use your college email.";
        auth.signOut();
      }
    })
    .catch((error) => {
      console.error("Login error:", error);
      alert("Login failed: " + error.message);
    });
};

  // ===================== AUTH CHECK =====================
  auth.onAuthStateChanged((user) => {
    const protectedPages = ["dashboard.html","profile.html"];
    const currentPage = window.location.pathname;

    if (!user) {
      // Redirect only if on protected page
      protectedPages.forEach(page => {
        if (currentPage.includes(page)) {
          window.location.href = "index.html";
        }
      });
    } else {
      // Already logged in on login page → redirect to dashboard
      if (currentPage.includes("index.html")) {
        window.location.href = "dashboard.html";
      }
    }
  });

  // ===================== LOGOUT =====================
  window.logout = () => {
    auth.signOut().then(() => {
      window.location.href = "index.html";
    });
  }

  // ===================== SAVE PROFILE =====================
  const saveBtn = document.getElementById("saveBtn");
  if(saveBtn){
    saveBtn.addEventListener("click", () => {
      const user = auth.currentUser;
      if(!user){ alert("❌ Not logged in"); return; }

      const name = document.getElementById("name").value.trim();
      const skills = document.getElementById("skills").value.split(",").map(s => s.trim()).filter(s => s.length>0);
      const location = document.getElementById("location").value.trim();
      const about = document.getElementById("about").value.trim();

      const slotStarts = Array.from(document.querySelectorAll(".slotStart")).map(i=>i.value);
      const slotEnds = Array.from(document.querySelectorAll(".slotEnd")).map(i=>i.value);

      const timings = slotStarts.map((start, idx)=>({start,end:slotEnds[idx]}));

      db.collection("users").doc(user.uid).set({
        uid: user.uid,
        email:user.email,
        name,
        skills,
        location,
        about,
        timings
      })
      .then(()=>{
        document.getElementById("status").innerText = "✅ Profile saved successfully! Refresh to view";
        console.log("Profile saved:",{name,skills,location,about,timings});
      })
      .catch((error)=>{
        console.error("Firestore error:",error);
        alert("❌ Error saving profile: "+error.message);
      });

    });
  }

});
