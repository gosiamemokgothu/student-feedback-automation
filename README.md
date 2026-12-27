# Loop | Student feedback

The React form posts five fields to n8n. A private Google Sheet holds responses. Gmail sends each student a confirmation. Both services need your own Google connections in n8n.

## 1. Set up the sheet

1. Open a blank Google Sheet and name the document Student Feedback.
2. Choose File → Import → Upload. Select Feedback.csv and insert it as a new sheet.
3. Rename the imported tab **Feedback**. Check that row 1 has seven separate headers, in this order.

```
submittedAt,studentName,email,courseName,rating,feedback,status
```

Keep the sheet private. Use your own email and made-up feedback for the demonstration.

## 2. Connect n8n

1. Create a workflow. Open the three-dot menu, select Import from File and choose StudentFeedback.json.
2. Open **Save to Sheets**. Connect your Google Sheets account. Under Document, replace the placeholder with the ID between /d/ and /edit in the spreadsheet URL. Keep Sheet set to Feedback by name, Append Row and Map Automatically. Keep RAW input so comments starting with = are treated as text.
3. Open **Thank student** and connect Gmail. Keep the recipient expression. It uses the email from Validate fields. Keep credentials inside n8n.
4. Save and publish or activate the workflow. Open **Receive feedback** and copy its Production URL. The allowed origin is http://localhost:5173. If the app runs elsewhere, update Allowed Origins to match the exact address and publish again.
5. Use this as a supervised demo. The webhook is public to anyone who knows the URL. Turn it off after assessment. Add abuse protection before public use.

## 3. Run React in VS Code

Use Node 24 and open the folder containing package.json. In Bash run

```bash
npm ci
cp .env.example .env.local
```

Open .env.local and paste the Production URL immediately after the equals sign. Save it. The resulting line will look similar to this example.

```text
VITE_WEBHOOK_URL=https://YOUR-WORKSPACE.app.n8n.cloud/webhook/student-feedback
```

```bash
npm test
npm run build
npm run dev -- --port 5173 --strictPort
```

Open http://localhost:5173. Restart Vite after changing .env.local. The URL is visible to browsers. Never place a password or Google token there.

## 4. Check before recording

| Test | Expected result |
| --- | --- |
| Submit an empty form | Five messages, no workflow run |
| Enter an invalid email | Fix the address before sending |
| Submit rating 2 with your email | One Needs follow-up row and one thank-you email |
| Submit rating 3 with your email | One Received row and one thank-you email |
| Sheet fails | Error shown, no email attempted |
| Gmail fails after saving | Warning shown, no second submission needed |

To check server validation directly, run this Bash command from the project folder. It sends only a rating. Expect HTTP 400 and no new row.

```bash
source .env.local
curl -i -d 'rating=6' "$VITE_WEBHOOK_URL"
```

If a submission is unconfirmed, check Executions and the sheet before retrying. A timeout can happen after a row is written. For a 404, check the workflow is active and the URL contains /webhook/ instead of /webhook-test/. A local build alone cannot test Google permissions.

## 5. Submit

Follow Loom-Guide.md. Capture your configured workflow, record the two cases and export your final workflow from n8n. Check your export for personal data and remove pinned test data. Submit the source ZIP, configured workflow JSON and a Loom link your tutor can open. Keep .env.local and node_modules out of the ZIP.
