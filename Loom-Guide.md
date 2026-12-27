# Loom recording guide | About two minutes

Use these speaking notes after testing your own setup. Adapt the reflection to what you actually experienced. Close private tabs, hide your webhook URL and avoid showing credentials or other students’ details.

## 0:00–0:25 | Show the form

“I built Loop to collect course feedback and help staff identify students who may need follow-up. The form asks for the student’s name, email, course, rating and comments.”

Submit an empty form. Then use your own email, a sample name, React, rating 2 and “I needed more time to practise hooks.” Submit once.

## 0:25–1:05 | Explain the workflow

Show a screenshot of your configured canvas. The included screenshot shows the imported workflow before Google connections are added.

| Node | Speaking point |
| --- | --- |
| Receive feedback | The browser uses Fetch to send a POST request to this webhook. |
| Validate fields | This Code node trims text, checks the email and converts a valid rating to a number. |
| Valid submission? | This IF node keeps incomplete responses out of the sheet. |
| Invalid input | Sends HTTP 400 if someone bypasses the form checks. |
| Rating 2 or less? | This IF node tests the boundary between 2 and 3. |
| Needs follow-up | Adds the low-rating status and a timestamp. |
| Received | Labels ratings 3 to 5 and adds a timestamp. |
| Save to Sheets | Appends the seven values to one row. |
| Storage failed | Returns HTTP 503 and skips email if saving fails. |
| Thank student | Sends a fixed Gmail thank-you to the validated address. |
| Saved and emailed | Tells React to show confirmation. |
| Saved without email | Tells React the row was saved even though email failed. |

## 1:05–1:30 | Prove both paths

Submit rating 3 with “The examples helped me understand state.” Show the two rows and point out the different statuses. Open one confirmation email. Use your own results and mention any errors honestly.

## 1:30–2:00 | Reflection prompts and sample answers

**What was challenging?** A rating arrives from a form as text. I needed to make sure 2 and 3 went down different paths. I also wanted to avoid duplicate rows if email failed.

**How did you solve it?** I checked for a single digit from 1 to 5 before converting it to a number. I used separate responses for storage and email failures so the student knows when the feedback is already saved.

**What did you learn?** Each node passes information to the next step. A successful save and a successful email are two different outcomes. Testing the boundary ratings and the failure paths helped me see why that matters.
