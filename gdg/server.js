const express = require("express");
const cors = require("cors");
const path = require("path");
const { google } = require("googleapis");
const admin = require("firebase-admin");

const app = express();
app.use(cors());
app.use(express.json());

// 🔐 Firebase Service Account
const serviceAccount = require(path.join(
  __dirname,
  "keys",
  "service-account.json"
));

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

// 🔑 Google Calendar Auth
const auth = new google.auth.GoogleAuth({
  keyFile: "./keys/service-account.json",
  scopes: ["https://www.googleapis.com/auth/calendar"],
});

const calendar = google.calendar({
  version: "v3",
  auth,
});

// 📌 CREATE GOOGLE MEET
app.post("/create-meet", async (req, res) => {
  try {
    const { requestId } = req.body;

    if (!requestId) {
      return res.status(400).send("Missing requestId");
    }

    const reqRef = db.collection("sessionRequests").doc(requestId);
    const reqSnap = await reqRef.get();

    if (!reqSnap.exists) {
      return res.status(404).send("Request not found");
    }

    const request = reqSnap.data();

    const startTime = new Date(Date.now() + 60 * 60 * 1000);
    const endTime = new Date(startTime.getTime() + 60 * 60 * 1000);

    const event = {
      summary: `Campus Tutor Session - ${request.skillRequested}`,
      description: `Mentor: ${request.mentorEmail}\nLearner: ${request.learnerEmail}`,
      start: { dateTime: startTime.toISOString() },
      end: { dateTime: endTime.toISOString() },
      conferenceData: {
        createRequest: {
          requestId: String(Date.now()),
          conferenceSolutionKey: { type: "hangoutsMeet" }
        }
      },
      attendees: [
        { email: request.mentorEmail },
        { email: request.learnerEmail }
      ]
    };

    const response = await calendar.events.insert({
      calendarId: "primary",
      resource: event,
      conferenceDataVersion: 1
    });

    await reqRef.update({
      status: "accepted",
      meetLink: response.data.hangoutLink,
      startTime: admin.firestore.Timestamp.fromDate(startTime),
      endTime: admin.firestore.Timestamp.fromDate(endTime)
    });

    res.json({
      success: true,
      meetLink: response.data.hangoutLink
    });

  } catch (error) {
    console.error("Meet creation error:", error);
    res.status(500).send("Meet creation failed");
  }
});

app.listen(3000, () => {
  console.log("✅ Server running at http://localhost:3000");
});
