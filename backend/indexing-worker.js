
/**
 * GOOGLE INDEXING WORKER
 * 
 * This script runs on a backend server (Node.js).
 * It listens to the Firebase 'indexing_queue', picks up PENDING requests,
 * and submits them to Google Search Console API.
 * 
 * It also listens to the 'users' collection for public profile updates and queues them.
 * 
 * SETUP:
 * 1. Install dependencies: `npm install firebase-admin googleapis`
 * 2. Place your service account JSON in `service-account.json`
 * 3. Run: `node indexing-worker.js`
 */

const admin = require('firebase-admin');
const { google } = require('googleapis');
const serviceAccount = require('./service-account.json'); // Your Key File

// 1. Initialize Firebase Admin
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: "https://fameupmedia-ea1e5-default-rtdb.firebaseio.com"
  });
}

const db = admin.database();
const firestore = admin.firestore();
const queueRef = db.ref('indexing_queue');

// 2. Initialize Google Search Console API
const jwtClient = new google.auth.JWT(
  serviceAccount.client_email,
  null,
  serviceAccount.private_key,
  ['https://www.googleapis.com/auth/indexing'],
  null
);

/**
 * Queue Indexing Request
 */
async function queueRequest(url, type) {
    const newRef = queueRef.push();
    await newRef.set({
        id: newRef.key,
        url,
        type,
        status: 'PENDING',
        requestedAt: new Date().toISOString()
    });
    console.log(`Queued: ${url}`);
}

/**
 * Watch Users Collection for Changes
 * Triggers indexing when a public influencer profile is created or updated.
 */
firestore.collection('users')
    .where('role', '==', 'creator') // 'creator' maps to INFLUENCER
    .where('status', '==', 'approved')
    .where('isPublicProfile', '==', true)
    .onSnapshot((snapshot) => {
        snapshot.docChanges().forEach((change) => {
            const user = change.doc.data();
            if (user.username) {
                const url = `https://fameupmedia.com/influencer/${user.username}`;
                // Only queue on Add or Modified
                if (change.type === 'added' || change.type === 'modified') {
                    queueRequest(url, 'PROFILE');
                }
            }
        });
    }, (error) => {
        console.error("Firestore Listener Error:", error);
    });

/**
 * Process Queue Function
 * Fetches pending requests and submits them.
 */
async function processQueue() {
  console.log(`[${new Date().toISOString()}] Checking Queue...`);
  
  try {
    const snapshot = await queueRef.orderByChild('status').equalTo('PENDING').limitToFirst(5).once('value');
    
    if (!snapshot.exists()) {
      console.log("No pending requests.");
      return;
    }

    const promises = [];

    snapshot.forEach((child) => {
      const req = child.val();
      const key = child.key;
      
      console.log(`Processing: ${req.url} (${req.type})`);

      const p = jwtClient.authorize().then(() => {
        return google.indexing('v3').urlNotifications.publish({
          auth: jwtClient,
          requestBody: {
            url: req.url,
            type: 'URL_UPDATED'
          }
        });
      }).then((res) => {
        console.log(`SUCCESS: ${req.url} -> Status ${res.status}`);
        return db.ref(`indexing_queue/${key}`).update({
          status: 'SUBMITTED',
          indexedAt: new Date().toISOString(),
          responseCode: res.status,
          error: null
        });
      }).catch((err) => {
        console.error(`FAILED: ${req.url}`, err.message);
        return db.ref(`indexing_queue/${key}`).update({
          status: 'FAILED',
          responseCode: err.code || 500,
          error: err.message
        });
      });

      promises.push(p);
    });

    await Promise.all(promises);
    console.log("Batch complete.");

  } catch (error) {
    console.error("Worker Error:", error);
  }
}

// Run every 60 seconds
setInterval(processQueue, 60000);
console.log("Indexing Worker Started. Listening for user updates & polling queue...");
