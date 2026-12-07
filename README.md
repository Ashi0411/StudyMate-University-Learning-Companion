# StudyMate – University Learning Companion

StudyMate keeps a four-year university record on this device: modules, grades, lecture progress, semester GPA, and overall CGPA.

## Screens

- **Dashboard** shows the overall CGPA, completed credits, module count, lecture progress, Years 1–4, and recent activity.
- **Academics** opens each year and semester. Tap a module card to open it. Edit and Delete stay on the card.
- **Assistant** answers from the grades saved in StudyMate. It can explain the current CGPA and what is still needed for a first class. Replies stay in English and include a short note of encouragement.
- **Profile** keeps the signed-in name, photo, and university. Login and registration are on this device.

The menu on each main screen can switch between light and dark. That choice is saved on the device.

## Grades

Only a saved grade counts toward GPA. An empty grade is left out.

| Grade | Grade point |
| --- | --- |
| A+ | 4.00 |
| A | 4.00 |
| A- | 3.70 |
| B+ | 3.30 |
| B | 3.00 |
| B- | 2.70 |

Semester GPA and the overall CGPA use credit-weighted grade points. Results are shown with two decimal places.

Class bands used by the assistant:

- **First Class:** CGPA 3.70 or above
- **Second Class Upper:** 3.30 to below 3.70
- **Second Class Lower:** 3.00 to below 3.30

Year 1 and Year 2 results are already saved. Years 3 and 4 are ready for new modules.

## Lectures

A new lecture starts as not read. The status buttons are **Read**, **Need Revision**, and **Complete**.

- Not read counts as 0
- Read counts as 25%
- Need Revision counts as 50%
- Complete counts as 100%

## Accounts

Accounts stay on this device. Login uses the name and password. Student ID and email are not asked for.

The app opens signed in as **Ashi**.

- Name: `Ashi`
- Password: `ashii2004`
- University: University of Colombo

Logout ends the session until the app is opened again. Opening it signs Ashi back in. Creating another account does not remove the saved academic record.

## Run

```bash
npm install
npm start
```

Other scripts:

- `npm run web`
- `npm run android`
- `npm run ios`

Web data is stored in the browser. On a phone it is stored in the app documents folder. There is no cloud account and the assistant is not connected to an outside AI service.
