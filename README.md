# ECE1778-2025F-Collaborative-Task-Manager
ECE1778H Creative Applications for Mobile Devices 2025 Fall Project

## Team Information
- **Team Member**: Yuye(Allen) Huang \
  **Student Number**: 1006663905 \
  **Email**: yuye.huang@mail.utoronto.ca
- **Team Member**: Siyu(Jasmine) Shao \
  **Student Number**: 1007147204 \
  **Email**: jasmine.shao@mail.utoronto.ca
- **Team Member**: Boyan(Anna) Liang \
  **Student Number**: 1007030650 \
  **Email**: annaanna.liang@mail.utoronto.ca

---

# Motivation

## Background
In recent years, the need for efficient and convenient mobile collaboration tools has grown rapidly, driven by the increasing number of student projects, small startups, and community teams. Effective coordination in these environments relies on transparent task distribution, progress visibility, and timely reminders. However, there remains a notable gap in existing mobile solutions: most task management apps are either designed for individual productivity or for large enterprise workflows, leaving small teams and informal groups without a simple, privacy-friendly, and device-integrated tool for real-time collaborative task management. For example, Google Tasks provides easy-to-use interfaces for individual scheduling but lacks shared task context, integrated reminders, or support for attaching media such as photos. Similarly, Microsoft To Do, while polished and widely adopted, also presents key limitations. It is tightly bound to the Microsoft 365 ecosystem and requires account authentication for even basic collaboration. This dependence on a single cloud platform reduces accessibility for informal teams or individual users seeking a lightweight, standalone tool.

## Problem Statement and its Significance
To bridge this gap, our project, Collaborative Task Manager, proposes a cross-platform (Android and IOS) mobile app that allows users to create, share, and manage team tasks efficiently, combining local persistence, device integration, and optional cloud collaboration within a simple and accessible interface.

By developing our own Collaborative Task Manager, we aimed to design an app that directly addresses the real workflow challenges we face as students and developers, while simultaneously producing a technically rich mobile application that leverages modern frameworks, native APIs, and backend integration.

This project not only solves a meaningful real-world problem but also provides our team with an opportunity to apply and extend our skills learned in this course.

---

# Objectives
The primary objective of the Collaborative Task Manager project is to design and develop a cross-platform mobile application that enables small teams and individual users to manage, share, and track tasks efficiently within a simple, intuitive, and privacy-conscious environment. Specifically, the project seeks to:

- Develop a responsive and user-friendly mobile interface that supports seamless navigation and consistent task management across Android and iOS platforms.

- Implement reliable local data persistence and synchronization so users can manage their tasks seamlessly, even without an internet connection.

- Enhance task organization and accountability by supporting shared task lists, due dates, priority levels, and timely notifications.

- Incorporate native mobile capabilities such as photo attachments to make task tracking more interactive and context-rich.

- Demonstrate scalable backend interaction by enabling smooth data handling, secure user management, and integration with external services where appropriate.

- Support collaboration and engagement through features like task sharing, user authentication, and optional cloud connectivity, ensuring usability for both teams and individual users.


Collectively, these objectives are intended to guide the development of a complete, well-structured, and extensible task management application that demonstrates practical competence with contemporary mobile frameworks, native device APIs, and cloud-based services.

---

# Technical Stack

### **1. Navigation – Expo Router**

The app uses **Expo Router** for file-based routing. Screens automatically become navigable routes, and dynamic paths (e.g., `[id].tsx` for task details) work out of the box.

- Simple, declarative navigation using `router.push()` and `router.replace()`
- Type-safe parameter handling
- No stack/tab boilerplate needed
- Excellent integration with Expo’s ecosystem



### **2. State Management – Redux Toolkit**

The app’s global state is managed through **Redux Toolkit**, including:

- `userSlice` for authentication state
- `taskSlice` for storing and updating all tasks
- Selectors (e.g., `selectTaskById`) for efficient querying
- Typed dispatch (`AppDispatch`) and selectors with TypeScript

Redux ensures predictable state updates across all screens, especially since tasks and authentication state must remain synchronized across Add/Edit, Home, Weather, and Details screens.



### **3. Local Persistence – AsyncStorage**

The application stores local credentials and locally saved tasks using **AsyncStorage**.

Use cases:
- Offline login mode
- Device-only task persistence
- Storing local user accounts (email + password pairs)

Local login mode ensures tasks remain **on this device only** and do **not synchronize across devices**.



### **4. Cloud Services – Firebase Authentication + Firestore Sync**

For cloud login, the app integrates:

- **Firebase Authentication** (email/password)
- **Remote task synchronization** using a custom Firestore-backed function (`getTasksForUser`, `upsertTaskForUser`)

Cloud mode enables:

- Multi-device continuity  
- Centralized storage of all tasks  
- Seamless login across platforms  




### **5. Native Device Features – Expo SDK**

The project uses several native Expo modules:

- **Expo Camera** – Capture photos and attach them to tasks
- **Expo Notifications** – Schedule reminders and daily alerts
- **Expo FileSystem + PDF generation service** – Export fully formatted task PDFs
- **React Native Share API** – Share tasks through system share dialogs




### **6. External Weather API – REST Integration (`weatherApi.ts`)**

A dedicated `weatherApi.ts` module is used to fetch real-time weather data for multiple cities.  
This includes:

- Current temperature and conditions  
- Hourly forecast  
- 7-day forecast  

The Weather screen demonstrates:

- **Asynchronous `fetch` requests**  
- **Dynamic UI rendering based on API response**
- **Error handling for network failures**
- **Data-driven components (Today, Hourly, Weekly weather sections)**




### **7. UI Framework & Component Architecture**

- **React Native + TypeScript** for typed, reusable UI components  
- Shared styling modules (`globalStyles`, `inputStyles`, `textStyles`)  
- Reusable building blocks such as:
  - `PrimaryButton`
  - `ActionButton`
  - `TaskCard`
  - `CameraButton`  

Visual consistency and modularity are maintained across all screens.



### **8. Development & Deployment Tools**

- **Expo Go** for rapid mobile preview  
- **Expo EAS Build** for generating Android and iOS builds  

---


# Features

The following feature set outlines how the project’s objectives will be achieved through the effective use of core React Native and Expo technologies. The features are divided into core and advanced components to reflect a structured, incremental development approach.

## Core Features

### 1. Navigation Structure
The application provides a clear and intuitive navigation flow connecting the Home screen, Add Task screen, Task Details screen, Login/Signup pages, and the Weather dashboard. Users can move smoothly between these screens, enabling efficient access to all task-related functions.

**How this fulfills course requirements:**  
- Satisfies the requirement for a multi-screen application.  
- Demonstrates structured navigation with dynamic, parameterized screen transitions.  

**How this supports project objectives:**  
- Enables a responsive and user-friendly interface.  
- Ensures seamless task management across platforms through consistent navigation patterns.


### 2. State Management and Persistence
Users’ tasks, login states, and preferences are preserved even after restarting the application. The system ensures a stable and reliable experience, allowing both offline usage and data continuity.

**How this fulfills course requirements:**  
- Meets the requirement for persistent local storage across app sessions.  
- Implements scalable global state management suitable for a medium-complexity mobile application.

**How this supports project objectives:**  
- Ensures uninterrupted task access, even without an internet connection.  
- Supports privacy-conscious workflows by allowing local-only usage when desired.

### 3. Notification Setup
The application sends reminder notifications for upcoming tasks. When a due date approaches, users receive an alert that helps them stay organized and aware of their responsibilities.

**How this fulfills course requirements:**  
- Satisfies the mandatory use of Expo Notifications.  
- Demonstrates proper scheduling and handling of local reminders.

**How this supports project objectives:**  
- Enhances accountability through timely reminders.  
- Helps users manage deadlines and maintain productive task habits.


### 4. Backend Integration
The application integrates with backend services to enrich the user experience. This includes cloud-based authentication for multi-device access and a live weather API that provides real-time contextual information to support planning.

**How this fulfills course requirements:**  
- Meets the requirement for backend integration through both authentication and external REST API consumption.  
- Demonstrates dynamic data fetching, handling asynchronous responses, and updating the UI accordingly.  

**How this supports project objectives:**  
- Provides scalable and secure data handling for team or multi-device usage.  
- Supplies contextual external information (e.g., weather forecasting) to support real-world task planning.


### 5. Deployment Plan
The application is packaged and deployed as a testable build, ensuring that all features—from navigation to notifications—operate correctly on real devices. This deployment process verifies that the app behaves consistently in a production-like environment.

**How this fulfills course requirements:**  
- Satisfies the requirement to deliver a deployable build using Expo EAS.  
- Provides an installable APK suitable for evaluation and user testing.

**How this supports project objectives:**  
- Ensures broad accessibility on mobile devices.  
- Allows the project to be demonstrated, tested, and used as a fully functional task management tool.



## Advanced Features

### 1. Photo Attachment via Expo Camera
Users can attach photos to their tasks by capturing images directly with their device’s camera. This allows tasks to include visual context—such as receipts, documents, or notes—which enhances clarity and supports richer task descriptions.

**How this fulfills course requirements:**  
- Meets the advanced feature requirement of integrating a mobile device capability (camera).  
- Demonstrates correct permission handling and interaction with native hardware.

**How this supports project objectives:**  
- Makes task tracking more interactive and context-rich.  
- Helps users better document responsibilities with real-world visual information.


### 2. Integration with External Services (Dynamic APIs)
The application retrieves and displays real-time weather information to help users plan their tasks more effectively. By integrating a live external API, the app presents current conditions, hourly forecasts, and weekly trends, offering meaningful context for scheduling and decision-making.

**How this fulfills course requirements:**  
- Satisfies the requirement to fetch and render live data from an external REST API.  
- Demonstrates dynamic UI updates based on asynchronous data.

**How this supports project objectives:**  
- Provides environmental context that enhances planning and organization.  
- Reflects scalable backend interaction through reliable data retrieval.

### 3. User Authentication
The app supports secure user login and account creation, enabling personalized task lists and optional cloud synchronization across devices. Users can choose between a local-only mode or authenticated cloud-based access depending on their privacy and collaboration needs.

**How this fulfills course requirements:**  
- Completes the advanced feature requirement for implementing user authentication.  
- Demonstrates proper handling of secure user sessions and backend interaction.

**How this supports project objectives:**  
- Enables multi-device continuity and collaboration for teams.  
- Supports privacy-conscious design by allowing local-only usage if preferred.


### 4. Social Sharing
Users are able to share individual tasks, summaries, or motivational messages through their device’s built-in sharing options. This extends task management beyond the app, allowing users to communicate progress or request collaboration through external apps such as messaging or email.

**How this fulfills course requirements:**  
- Demonstrates integration with native mobile sharing capabilities.  
- Provides functionality beyond the core requirements, enriching user engagement.

**How this supports project objectives:**  
- Promotes communication and collaboration among team members.  
- Enhances user satisfaction by enabling the sharing of achievements and updates.

---

# **User Guide**
## **Login Screen**

<img src="UserGuideScreenshot/Login.png" width="300" />

When the app launches, users are presented with the **Login** interface.

### **Local Login (Offline Mode)**

- Users enter their **email** and **password**, then tap **“Login (Local)”**.
- This login mode works entirely offline and does **not** require an internet connection.
- **Important:**  
  Tasks created or edited under **Local Login are stored only on the device**.  
  They are **not synchronized across devices** and will not appear on another phone or after reinstalling the app.

This mode is ideal for personal use, testing, or environments without network connectivity.


### **Firebase Login (Cloud Mode)**

- Users can tap **“Login with Firebase”** to authenticate through a cloud-backed account.
- User credentials and tasks are stored securely on Firebase.
- **Important:**  
  Tasks created under Firebase login are **synchronized across devices**.  
  Users can access the same task list on any device where they log in with their Firebase account.

This mode enables multi-device collaboration and cross-platform consistency.

## **Sign Up Screen**

<img src="UserGuideScreenshot/Signup.png" width="300" />

Users without an account can switch to the **Sign Up** tab.

**How to Sign Up:**
1. Enter a properly formatted **email** (checked by email validator).
2. Enter a **password**.
3. Re-enter the same password in **Confirm Password** (passwords must match).
4. Tap **“Sign Up”** to create the new account.
5. Upon success, the app automatically goes to the login page.

Both screens include an option to **Clear All Saved Accounts & Tasks** for resetting local data.

## **Main Screen**

<img src="UserGuideScreenshot/Main.png" width="300" />

After logging in, users arrive on the Main screen, where they can see and manage all tasks.

Key elements include:
- **Task Summary Cards** showing Total, Completed, and High Priority counts.
- **Task Filters**:  
  - **ALL** – all tasks  
  - **TODAY** – tasks due today  
  - **UPCOMING** – future tasks  
- **Sort Options**:  
  Tap the **Sort** menu to organize tasks by:  
  - Due date (ascending/descending)  
  - Priority (ascending/descending)  
- **Show Completed Toggle**: show or hide finished tasks.

Tasks are displayed with:
- Title  
- Due date  
- Priority indicator (green = low, yellow = medium, red = high)

Tapping any task opens its detailed view.

<img src="UserGuideScreenshot/Add.png" width="300" />

Users can quickly create tasks using the floating **+** button.
Enter:
   - Title  
   - Description (optional)  
   - Priority (low, medium, high)  
   - Due date
   - Reminder
   - (Optional) Tap **Take Photo** to attach an image to the task.

Tap **Save Task** to add it to your list.

Tap the **Logout** button in the top-right corner of the My Tasks screen.
   - The app returns to the Login/Sign Up interface.

## **Task Detail Screen**

<img src="UserGuideScreenshot/Details.png" width="300" />

The **Task Details** screen provides a complete view of an individual task, including its status, priority, due date, description, and any attached photos. From this page, users can edit the task, share it, export it as a PDF, or delete it. This screen is designed to present all critical information in one place while offering convenient management actions.


### **1. Viewing Task Information**

At the top of the screen, users see the task title and key details, including:

- **Status** (e.g., Ongoing or Completed)  
- **Priority** (Low, Medium, or High)  
- **Due date and time**  
- **Description** (if provided; otherwise shown as “No description”)  

If the task has a photo attached, it is displayed in a full-width preview under the “Attached Photo” section.

Users can:
- visually review the image for context (e.g., meeting notes, location reminders, receipts)
- verify that the correct image is associated with the task  

Photos are saved based on the login mode:
- **Local login:** stored locally on the device  
- **Firebase login:** stored in cloud storage 


### **2. Editing the Task**

<img src="UserGuideScreenshot/Edit.png" width="300" />

At the bottom of the screen, the **blue pencil icon** allows users to modify the task.

**Edit includes:**
- Title  
- Description  
- Priority  
- Status  
- Due date and time  
- Attached photo  

Once changes are saved, the updated task appears on the Main Screen immediately.


### **3. Sharing the Task**

The **share icon** lets users distribute the task’s details via the device’s native share sheet.

Users can share through:
- Messages  
- Email  
- AirDrop  
- Social apps  
- Other share-enabled platforms  

This is useful for collaborative work environments or quick communication.


### **4. Exporting the Task as a PDF**

The **PDF icon** allows users to export the task details—including title, due date, description, and photo—into a formal PDF document.

Common uses:
- Saving a task record  
- Sending a formatted report  
- Attaching the information to emails or submissions  

The PDF is generated locally using the task's current information.


### **5. Deleting the Task**

The **red trash icon** permanently removes the task from the system.

Users must confirm deletion, and once deleted:
- The task is removed from the Home Screen  
- The change is saved to local storage or Firebase depending on login mode  


## **Weather Screen**

<img src="UserGuideScreenshot/Weather.png" width="300" />

The **Weather** screen provides real-time and forecasted weather information to help users plan their tasks more effectively. This feature integrates a third-party weather API and presents the data in a clean, easy-to-navigate format. Users can switch between cities, check hourly conditions, and review a full 7-day outlook.

At the top of the screen, a row of city buttons allows users to quickly switch between multiple preset locations, such as:

- Toronto  
- New York  
- Vancouver  
- Beijing  

Users can:
- Tap any city name to instantly refresh the weather data for that location.
- The selected city is highlighted for clarity.
- The city label below (e.g., *Toronto, Canada*) confirms which location is currently active.

A large weather card displays the **current conditions**, including:

- **Temperature** (e.g., –1°C)  
- **Weather description** (e.g., Partly cloudy)  
- **Wind speed**
- A corresponding **weather icon**  

The **hourly forecast section** shows upcoming weather conditions for the next several hours.

Each hourly card includes:
- Projected temperature  
- Precipitation probability (%)

The **7-day forecast** displays the expected weather trends for the upcoming week.

Each day card shows:
- High / Low temperature  
- Weather icon  
- Precipitation probability


## Notifications and Reminders

<img src="UserGuideScreenshot/Notification.JPG" width="300" />

The app supports two types of local notifications:

1. **Daily Reminder**
   - Every day at **9:00 AM**, the app schedules a local notification encouraging the user to review their tasks.
   - This is automatically set up after the user has granted notification permission.

2. **Due-Time Reminder**
   - When creating or editing a task, users can enable a **Reminder** before the due time.
   - The app schedules a local notification shortly before the task’s due date/time.
   - This helps users remember important deadlines without constantly checking the app.

---

# Development Guide

This section describes how to set up the project locally, install dependencies, and run the application in development mode.

## 1. Prerequisites

Before running the project, ensure the following tools are installed:

### Required
- Node.js ≥ 18
- npm ≥ 9
- Expo CLI
- Git
- Android Studio (SDK 34)

Project stack: Expo SDK 54, React Native 0.81.5, TypeScript 5.9, Expo Router v6, Redux Toolkit, AsyncStorage, Firebase, Expo Camera/Notifications.

## 2. Cloning the Repository

```sh
git clone https://github.com/jassiyu/ECE1778-2025F-React-Project.git
cd ECE1778-2025F-React-Project
```

## 3. Installing Dependencies

```sh
npm install
```

## 4. Project Structure

The project follows Expo Router’s file-based navigation system.

```
/
├─app
│  │  add-edit.tsx
│  │  _layout.tsx
│  │  
│  ├─(auth)
│  │      index.tsx
│  │      _layout.tsx
│  │      
│  ├─(tabs)
│  │      index.tsx
│  │      weather.tsx
│  │      _layout.tsx
│  │      
│  └─details
│          [id].tsx
│          
├─assets
│      adaptive-icon.png
│      favicon.png
│      icon.png
│      splash-icon.png
│      
├─components
│      ActionButton.tsx
│      CameraButton.tsx
│      Card.tsx
│      LoginScreenContent.tsx
│      PrimaryButton.tsx
│      StatsOverview.tsx
│      TaskCard.tsx
│      TaskFilters.tsx
│      TaskItem.tsx
│      
├─constants
│      colors.ts
│      
├─features
│      .DS_Store
│      taskSlice.ts
│      userSlice.ts
│      
├─Service
│      camera.ts
│      exportTaskPdf.ts
│      firebase.ts
│      notification.ts
│      shareTask.ts
│      userTasksBackend.ts
│      weatherApi.ts
│      
├─storage
│      authStorage.ts
│      taskStorage.ts
│      
├─store
│      store.ts
│      
├─styles
│      buttonStyles.ts
│      cardStyles.ts
│      globalStyles.ts
│      inputStyles.ts
│      listStyles.ts
│      textStyles.ts
│      
├─types
│      index.ts
│      
└─UserGuideScreenshot
        Add.png
        Details.png
        Edit.png
        Login.png
        Main.png
        Signup.png
        Weather.png
```

Expo typed routes are enabled under:
```json
"experiments": { "typedRoutes": true }
```

## 5. Running the App

Start the application using:

```sh
npx expo start
```

This launches the Expo development server. You may scan the QR code with Expo Go or run it on an emulator.

# Deployment Information

This section outlines how the application is packaged and delivered for Android using Expo’s EAS Build service.

## 1. Build Configuration

The project uses the **preview** profile defined in `eas.json`:

- **Distribution:** internal  
- **Platform:** Android  
- **Artifact:** APK  
- **Workflow:** managed  

This profile produces a directly installable `.apk` file.

## 2. App Configuration

Key deployment settings (from `app.json`):

- **Android package name:** `com.anonymous.collaborativetaskmanager`
- **Permissions:**
  - `android.permission.CAMERA`
  - `android.permission.RECORD_AUDIO`
- **Enabled plugins:**
  - expo-router  
  - expo-camera  
  - expo-notifications  
- **Adaptive icon** and **splash screen** included  
- **Edge-to-edge UI** enabled on Android 13+

These configurations ensure the build runs identically across Expo Go, emulators, and standalone APKs.

## 3. Building the APK

To reproduce the APK used for submission:

```sh
npm exec eas build --platform android --profile preview
```

## 4. Final APK

The generated APK is included directly in the root directory of this repository.

---



## **Individual Contributions**
**Note on Git Commit History:**  
Due to a technical issue encountered during development, two team members, Yuye(Allen) Huang and Boyan(Anna) Liang, were unable to properly authenticate Git commits using their individual GitHub accounts. As a temporary workaround, both members contributed code through the same shared Git identity on the main branch. Although the commit history does not fully reflect individual authorship, we documented all contributions internally to ensure accurate representation of each member’s work. The shared commit history therefore reflects collaborative development activity rather than the work of a single contributor.


## Team Contributions Summary

| **Category** | **Task Description** | **Anna** | **Jasmine** | **Allen** |
|--------------|----------------------|----------|-------------|-----------|
| **Project Setup** | Initial project structure, Expo configuration, EAS build setup, lockfile fixes | ✔️ | ✔️ | — |
| **Navigation & App Structure** | Restructured `app/` directory, fixed routing, removed menu bar from auth screen | — | ✔️ | — |
| **State Management & Logic** | Implement Redux logic, maintain global state flow | ✔️ | ✔️ | — |
| **Task CRUD Features** | Implement create, edit, delete functions; fix due date bugs; refine task logic | ✔️ | ✔️ | — |
| **UI/UX Design** | Global styling, home screen UI redesign, details screen improvements, icon updates | ✔️ | ✔️ | ✔️ |
| **Filtering & Sorting** | Added filters, show completed toggle, task stats | — | ✔️ | — |
| **Notifications** | Implement reminder scheduling, daily notifications, time-offset logic | — | ✔️ | — |
| **Camera Integration** | Implement camera & URI handling; attach photo feature | ✔️ | ✔️ | ✔️ |
| **Weather Feature** | Implement weather API integration, fix UI flow, improve usability | — | — | ✔️ |
| **PDF Export & Sharing** | Add task PDF export and sharing functionality | — | — | ✔️ |
| **User Authentication** | Firebase setup, login/signup pages, cloud sync | — | — | ✔️ |
| **Local Login Mode** | AsyncStorage-based authentication, offline task persistence | ✔️ | — | — |
| **Backend Integration** | Firebase database integration, REST API (JSON Server) interactions | ✔️ | — | ✔️ |
| **Bug Fixing** | Fix null image URIs, due date issues, UI bugs, empty URI bug | ✔️ | ✔️ | ✔️ |
| **Deployment** | EAS Build, fix environment issues, update config | ✔️ | — | ✔️ |



---

## **Lessons Learned and Concluding Remarks**

The development of the Collaborative Task Manager provided valuable insights into both the technical and collaborative aspects of building a modern cross-platform mobile application. Throughout the project, the team engaged with a broad spectrum of React Native and Expo concepts—ranging from navigation and state management to native device integration and backend communication—which contributed significantly to our understanding of mobile software development.


We gained practical experience dealing with asynchronous workflows and multi-source data dependencies. Implementing task reminders, attaching camera images, exporting tasks as PDFs, and synchronizing data across devices required careful consideration of lifecycle events, permission handling, and error resilience. These challenges reinforced the need for thoughtful modularization and robust state handling, especially in environments where network availability or device capabilities vary widely.

From a frontend perspective, the project highlighted the value of iterative interface design and continuous refinement. Ensuring consistent user experience across multiple screens, managing layout responsiveness, and designing intuitive interaction flows were recurring themes throughout development. These efforts helped us better appreciate the balance between functionality and usability in mobile app design.

On the backend side, integrating Firebase Authentication and external REST APIs deepened our understanding of secure session management, cross-device consistency, and dynamic data fetching. This experience strengthened our ability to work with authentication flows, remote data retrieval, and cloud-enabled features—skills that are increasingly important in contemporary mobile development.

Finally, the project emphasized the importance of teamwork, version control discipline, and clear communication. Coordinating contributions, resolving merge conflicts, and maintaining a coherent codebase required deliberate planning and collective responsibility. Despite occasional technical challenges, the collaborative process ultimately made the project more robust and better aligned with the original vision.

---

 ## Video Demo
 [Video Demo Link](https://drive.google.com/file/d/1TKOrEmrG26kQSkyoCOWa_lXNKVC7HLRv/view?usp=sharing)
