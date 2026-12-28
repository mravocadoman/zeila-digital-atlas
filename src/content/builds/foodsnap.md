---
title: FoodSnap
type: project
tags: [build-log]
updated: 2026-12-28
slug: foodsnap
public: true
status: live
kind: App
url: https://foodsnap.fit
started: 2026-04-06
tagline: Take a photo of your meal and get its calories and macros.
---

# FoodSnap

FoodSnap is a food diary that does the counting for you. You photograph a meal, an AI estimates the calories, protein, carbs and fat, and the numbers are logged against your daily targets. It grew from a simple macro tracker into a wider health companion with sleep, blood tests and activity, and it is also built for coaches who want to follow their clients' logs.

## Features
- Snap a photo of a meal, or describe it in words, and get calories, protein, carbs, fat, sugar and fiber.
- Daily targets worked out from your body, goal and gender, with separate targets for training days and rest days. The app knows your usual training days and switches targets on its own.
- Fix any estimate by hand, change the portion, or save a meal as a favorite for one-tap logging.
- Your usual meals offered for the time of day, logged in one tap, and a rough entry for a day you forgot.
- An evening reminder in the phone app, only on days with nothing logged.
- Portion memory: correct a portion once and the app remembers your usual serving of that food.
- Log a meal for an earlier time if you forgot, up to 30 days back.
- AI meal ideas that fill the macros you still have left for the day.
- A weekly AI review of your last 7 or 30 days, in a friendly or a blunt "gym bro" tone.
- Fasting timer with an eating window.
- Weight, body measurements, progress photos and a body fat estimate from a photo.
- Your patterns: how alcohol, late meals, overeating and training go together with your sleep and resting heart rate, over the last 90 days.
- Alcoholic drinks counted from the meal photo or description.
- Calories eaten next to calories burned, and an AI review that reads food, drinks, sleep, steps and activity day by day.
- A list of foods to avoid in the settings.
- Blood tests read from a photo or PDF of the lab report, with out-of-range values highlighted.
- A two-tap morning sleep check-in, and supplement tracking.
- Sleep, steps and resting heart rate pulled in from the phone's health data on Android.
- A coach view that shows each client's food, sleep, blood tests and training, and flags who needs attention.
- Works in the browser and as an Android app.

## Next
- [x] Package the app for Android so it installs like any other app
- [x] Prepare an iPhone version of the app
- [ ] Publish the Android app on Google Play
- [ ] Release the iPhone version

## Log
### 2026-12-28 · Log your usual meal in one tap
FoodSnap now looks at what you ate over the last year and offers your usual meals for that time of day under "Same as usual", so a repeat meal is one tap, with an undo. If you logged nothing on a day, you can mark it as a light, normal or heavy one, sized from your own full days, so the gap does not spoil your averages. The phone app can remind you at 20:00, only on days without a meal. You can also change your password in the settings, and signing in with Google is built and appears once it is switched on.

### 2026-12-25 · What your evenings do to your sleep, and a simpler app
FoodSnap can now compare the nights after alcohol, a late meal, overeating or a workout with your other nights, and show what changes in your sleep and resting heart rate. It needs at least three days of each before it says anything. Logging a meal got shorter: the advice about plates and forks and the portion notes are gone, and the app returns to your day after saving. The gut tab was removed, a blank screen when opening a meal was fixed, and the health page shows calories eaten against calories burned. The app also moved off the website builder it started on, to hosting and a database I control, and the iPhone version, not released yet, is set up to read Apple Health.

### 2026-11-02 · Coaches see who needs attention
Each client card on the coach dashboard now lists what is off over the last 7 complete days: fewer than 4 days logged, calories more than 15% away from target, protein under 80% of target, short or poor sleep, or planned training days with no workout logged. Flagged clients move to the top with an amber border, and the header says how many need attention, so a coach can spend time where it matters instead of opening every log.

### 2026-10-13 · Smarter portion guesses and phone health data
The AI now measures food against the cutlery, plates, bowls and mugs in the photo before it estimates grams, and the app suggests putting a fork or spoon next to the plate. Two days earlier the Android app started reading sleep, steps and resting heart rate from the phone's health data, which trackers like Fitbit and Garmin feed into. It asks only for those three permissions, and a new privacy page explains how health data, the AI and coaches are handled.

### 2026-09-05 · Health, not just food
Added a Health page with a morning sleep check-in and blood tests: photograph or upload a lab report and every marker, value and reference range is read out for you to confirm, with no diagnosis. The AI's daily tips now take your sleep and out-of-range markers into account, and gut tracking moved under Health as a tab. The landing page was rewritten around whole-person health, and a section for coaches replaced a block of made-up stats.
![The FoodSnap landing page, rewritten around nutrition, sleep, blood work and training](/builds/foodsnap/landing-hero.jpg)

### 2026-09-03 · Coaches can follow their clients
A client connects to a coach with an invite code, and the coach sees their meals with photos, weight, training, recovery and gut symptoms over 7, 14 or 30 days, read only. Coaches get their own sign-up path and a short checklist for adding the first client. The same day the AI moved to a newer model after the old one was retired, and the app was renamed and set up for an iPhone version as well as Android.
![The section of the landing page for coaches and dietitians](/builds/foodsnap/coaches-section.jpg)

### 2026-09-02 · Out of the builder, into my own hands
The app left the no-code builder it was started in and now lives in a project I fully control. The AI features also require a signed-in user now, so strangers cannot use up the AI.

### 2026-07-29 · Portions that remember
You can change the size of a meal and the numbers follow. When you correct a portion, the app remembers your usual serving of that food, so its next estimate starts closer. The AI calls were also simplified so they go to the model directly.
![The landing page feature list, with blood tests, sleep check-in, gut tracking and portion memory](/builds/foodsnap/health-features.jpg)

### 2026-07-11 · Favorites and backdating
Log a meal for an earlier day and time, up to 30 days back, with a clear note before saving so nothing gets backdated by accident. A meal logged from a photo can be saved as a favorite in one tap, and on the phone the camera now opens on the back lens.

### 2026-07-10 · Ready for a phone, targets that fit your body
The Android version got its own FoodSnap name, icon and launch screen. Protein, fat, water and workout calorie targets now take gender into account as well as weight and goal.

### 2026-07-07 · Gut health, a calmer home screen and a guide page
Added gut tracking: pick diet presets such as low FODMAP or lactose free, list your known triggers, log symptoms, and the AI warns you when a meal contains a trigger and suggests a swap. The separate Progress tab was folded into the home screen, which also gained a weekly recap and a "log again" search for past meals. A public guide page on AI calorie tracking and the basics that help the site show up in search went live the same day.
![The public guide page on AI calorie tracking](/builds/foodsnap/ai-calorie-tracker-page.jpg)

### 2026-07-05 · Fasting controls
The fasting timer got manual start and stop controls, so a fast can be logged when it does not match the usual eating window.

### 2026-04-22 · A landing page with real screens
The landing page was rebuilt around screenshots of the real app, and the password reset email now lands on the right page.
![The landing page on a phone](/builds/foodsnap/landing-mobile.jpg)

### 2026-04-19 · Quick Add library
Foods you eat often are saved in a library so you can log them in a couple of taps instead of photographing every time.

### 2026-04-09 · Named FoodSnap, with a landing page
The app got its name and its public landing page, and the workout section was taken out to keep the focus on food. Fasting windows, browsing past days, a meal detail view and quick weight entry came in the same days.

### 2026-04-08 · The big first day
Most of the core appeared in a single day: meal photo analysis, macros tied to your calorie target, separate training day and rest day targets, editing a meal's numbers inline, body photos with a body fat estimate, extra body measurements, a free-writing journal, meal ideas and an optional snarky tone for the AI.
![Settings for the AI's personality, body goal and training day targets](/builds/foodsnap/training-week-settings.jpg)

### 2026-04-06 · First version
Started the project as a photo-based macro tracker that could be tried without an account. Within a day it could also read a meal from a text description, track supplements and keep a journal, with a short set-up after sign-up.
