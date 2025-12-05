# ECE1778-2025F-Collaborative-Task-Manager
ECE1778H Creative Applications for Mobile Devices 2025 Fall Project

## Team Members
- **Team Member**: Yuye(Allen) Huang \
  **Student Number**: 1006663905
- **Team Member**: Siyu(Jasmine) Shao \
  **Student Number**: 1007147204
- **Team Member**: Boyan(Anna) Liang \
  **Student Number**: 1007030650

# Motivation

## Background
In recent years, the need for efficient and convenient mobile collaboration tools has grown rapidly, driven by the increasing number of student projects, small startups, and community teams. Effective coordination in these environments relies on transparent task distribution, progress visibility, and timely reminders. However, there remains a notable gap in existing mobile solutions: most task management apps are either designed for individual productivity or for large enterprise workflows, leaving small teams and informal groups without a simple, privacy-friendly, and device-integrated tool for real-time collaborative task management. For example, Google Tasks provides easy-to-use interfaces for individual scheduling but lacks shared task context, integrated reminders, or support for attaching media such as photos. Similarly, Microsoft To Do, while polished and widely adopted, also presents key limitations. It is tightly bound to the Microsoft 365 ecosystem and requires account authentication for even basic collaboration. This dependence on a single cloud platform reduces accessibility for informal teams or individual users seeking a lightweight, standalone tool.

## Problem Statement and its Significance
To bridge this gap, our project, Collaborative Task Manager, proposes a cross-platform (Android and IOS) mobile app that allows users to create, share, and manage team tasks efficiently, combining local persistence, device integration, and optional cloud collaboration within a simple and accessible interface.

By developing our own Collaborative Task Manager, we aimed to design an app that directly addresses the real workflow challenges we face as students and developers, while simultaneously producing a technically rich mobile application that leverages modern frameworks, native APIs, and backend integration.

This project not only solves a meaningful real-world problem but also provides our team with an opportunity to apply and extend our skills learned in this course.

## Why the Project Is Worth Pursuing
From a business perspective, the Collaborative Task Manager goes beyond filling a functional gap, which focuses on market accessibility and product scalability. By emphasizing ease of use, native device features, and broad platform support, it targets an underserved segment between personal and enterprise-level tools. Its lightweight structure and low entry barrier make it suitable for widespread adoption among students, freelancers, and small teams, offering potential for commercial development or integration into larger productivity ecosystems.

## Target User
The Collaborative Task Manager is designed for small groups and individuals who need an organized, mobile-friendly way to manage tasks and coordinate responsibilities. Its primary users include student project teams, small startups, and community organizers who want to share task updates, assign priorities, and receive reminders without relying on complex enterprise platforms. The app also serves individual users who prefer a simple, cross-platform tool for personal productivity, offering features such as due-date scheduling, photo or note attachments, and offline data access.

# Objective
The primary objective of the Collaborative Task Manager project is to design and develop a cross-platform mobile application that enables small teams and individual users to manage, share, and track tasks efficiently within a simple, intuitive, and privacy-conscious environment. Specifically, the project seeks to:

- Develop a responsive and user-friendly mobile interface that supports seamless navigation and consistent task management across Android and iOS platforms.

- Implement reliable local data persistence and synchronization so users can manage their tasks seamlessly, even without an internet connection.

- Enhance task organization and accountability by supporting shared task lists, due dates, priority levels, and timely notifications.

- Incorporate native mobile capabilities such as photo attachments to make task tracking more interactive and context-rich.

- Demonstrate scalable backend interaction by enabling smooth data handling, secure user management, and integration with external services where appropriate.

- Support collaboration and engagement through features like task sharing, user authentication, and optional cloud connectivity, ensuring usability for both teams and individual users.

# Key Features

The following feature set outlines how the project’s objectives will be achieved through the effective use of core React Native and Expo technologies. The features are divided into core and advanced components to reflect a structured, incremental development approach.

## Core Features

### 1. Navigation Structure
The app will implement navigation using [React Navigation](https://reactnavigation.org/), combining a Stack and Tab Navigator to connect screens such as Home, Add Task, and Task Details. This ensures a smooth and intuitive user experience while demonstrating structured multi-screen navigation in React Native.

### 2. State Management and Persistence
Global task data will be managed with the [React Context API](https://react.dev/reference/react/useContext) and stored locally using AsyncStorage. The Context API maintains reactive in-memory state across screens, while AsyncStorage ensures that data persists between sessions, allowing users to keep their tasks after closing or restarting the app. This hybrid setup enables offline access and a responsive user experience without requiring a constant network connection.

### 3. Notification Setup
To enhance user engagement, the app will integrate [Expo Notifications](https://docs.expo.dev/versions/latest/sdk/notifications/) for scheduling local reminders when tasks are due soon. This demonstrates the use of a core Expo API and adds meaningful mobile functionality without requiring a backend notification service.

### 4. Backend Integration
A mock REST API created with [JSON Server](https://github.com/typicode/json-server) will simulate backend functionality by providing task categories and sample data in JSON format. This setup allows the app to demonstrate fundamental backend communication and asynchronous data handling in a controlled environment. It serves as the foundation for the advanced integration of live third-party APIs introduced in later development stages.

### 5. Deployment Plan
The application will be built and deployed using [Expo EAS Build](https://docs.expo.dev/eas/), targeting both Android and iOS. This tool simplifies the packaging and distribution process, ensuring the project meets deployment requirements efficiently within the course timeline.

## Advanced Features

### 1. Photo Attachment via Expo Camera
The app will allow users to attach photos to their tasks by capturing images directly using the device camera. This will be implemented with the [Expo Camera API](https://docs.expo.dev/versions/latest/sdk/camera), which provides camera preview, permission handling, and photo capture functionalities within React Native. Once a photo is taken, its URI will be stored in the app’s state and displayed in the task details screen using the built-in `<Image>` component. This feature enhances interactivity and demonstrates integration with native device capabilities.

### 2. Integration with External Services (Dynamic APIs)
To enrich the app’s content and demonstrate external API integration, the project will connect to third-party APIs such as weather, calendar, or news APIs. For instance, weather data can be fetched and displayed to help users plan tasks around weather conditions. This will be implemented using the JavaScript `fetch()` method or [Axios](https://axios-http.com/docs/intro), handling both asynchronous calls and error management. This integration fulfills the course requirement of dynamic data retrieval from an external REST API, showcasing backend communication and UI reactivity.

### 3. User Authentication
The app will incorporate user authentication to support secure and personalized user experiences. Using [Firebase Authentication](https://firebase.google.com/docs) or [Supabase Auth](https://supabase.com/docs/guides), users can register and log in with email and password credentials. Auth tokens will be securely stored locally with AsyncStorage to persist sessions. This feature highlights the implementation of external backend services and secure user management.

### 4. Social Sharing
Users will be able to share their completed tasks or motivational updates via the native sharing interface. This will leverage the [React Native Share API](https://supabase.com/docs/guides), enabling quick content sharing across apps such as Messages, Email, or social media platforms. Integrating this feature demonstrates proficiency in using native APIs to enhance user engagement and community interaction, providing users with a sense of accomplishment and connectivity.

## Project Scope and Feasibility
The project aims to deliver a complete and polished task management application that effectively utilizes React Native and Expo frameworks while maintaining a realistic development scope. The app combines essential functionalities such as navigation, data persistence, notifications, and backend integration to meet the course’s core technical requirements.

The inclusion of advanced features, photo attachments through Expo Camera, integration with external APIs, user authentication, and social sharing enhances the app’s interactivity and complexity without exceeding the feasible workload for the project timeline. Each feature is modular and designed to integrate smoothly with the existing system architecture, ensuring that the development process remains maintainable and low-risk.

By leveraging reliable and well-documented technologies such as React Native, Expo and Firebase/Supabase Authentication, the team ensures stability and scalability in both frontend and backend components. The scope remains well-balanced, ambitious enough to showcase technical proficiency with advanced APIs and mobile frameworks, yet achievable within the course duration.

# **Tentative Plan**

Our team will collaborate following a structured and time-bound development schedule to ensure smooth progress, comprehensive feature coverage, and timely completion.  

Tasks are divided into **Design**, **Frontend**, **Backend / Integration**, **Testing and Integration**, and **Deployment and Presentation**, aligning with course deliverables and ensuring balanced workload distribution across members.

---

## **Task Details**

| **Category** | **Description** |
|---------------|----------------|
| **Design** | 1. Define app architecture, navigation flow, and screen wireframes (Home, Add Task, Task Details, Profile).<br>2. Specify TypeScript types for components, navigation props, and data models.<br>3. Design global Context API structure for task and authentication states.<br>4. Plan integration of local persistence using AsyncStorage.<br>5. Determine API endpoints for mock REST API and third-party services (e.g., weather/news API).<br>6. Design Firebase/Supabase Authentication structure for future user login integration.<br>7. Set up development environment and Git repository with Expo and TypeScript. |
| **Frontend** | 1. Develop core UI components using React Native and Expo.<br>2. Implement Stack and Tab Navigation with TypeScript typing for screen transitions.<br>3. Build screens:<br> a. Home screen with FlatList displaying tasks.<br> b. Add/Edit Task screen with form validation and due date picker.<br> c. Task Details screen showing task info, image (if attached), and share button.<br>4. Integrate Expo Camera for photo attachment.<br>5. Connect frontend with mock REST API for fetching categories and dynamic data. |
| **Backend / Integration** | 1. Create and configure a mock REST API using JSON Server for development testing.<br>2. Implement API requests using `fetch` or Axios with async/await and error handling.<br>3. Set up Firebase or Supabase Authentication for email/password login.<br>4. Store authentication tokens securely using AsyncStorage.<br>5. Enable image uploads and storage using Firebase Storage or Expo FileSystem.<br>6. Implement Expo Notifications for task reminders and user engagement. |
| **Testing and Integration** | 1. Perform unit and integration testing across all major components.<br> a. Validate navigation flows and prop passing.<br> b. Test AsyncStorage read/write reliability.<br> c. Verify correct handling of API responses and errors.<br>2. Conduct manual testing on Android and iOS simulators.<br>3. Validate advanced features（camera, sharing, notifications, authentication）in integrated environment.<br>4. Optimize performance (reduce render time, API latency, memory usage). |
| **Deployment and Presentation** | 1. Configure Expo EAS Build pipeline for Android and iOS testing.<br>2. Generate APK or Expo Go build for team and instructor testing.<br>3. Conduct final bug fixes and usability refinements.<br>4. Prepare project presentation slides and demo video.<br>5. Submit documentation including feature summary, implementation details, and code repository link. |

---

# **User Guide**
## **Login Screen**

login page screenshot here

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

signup page screenshot here

Users without an account can switch to the **Sign Up** tab.

**How to Sign Up:**
1. Enter a properly formatted **email** (checked by email validator).
2. Enter a **password**.
3. Re-enter the same password in **Confirm Password** (passwords must match).
4. Tap **“Sign Up”** to create the new account.
5. Upon success, the app automatically goes to the login page.

Both screens include an option to **Clear All Saved Accounts & Tasks** for resetting local data.

## **Main Screen**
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

## **Individual Contributions**
**Note on Git Commit History:**  
Due to a technical issue encountered during development, two team members, Yuye(Allen) Huang and Boyan(Anna) Liang, were unable to properly authenticate Git commits using their individual GitHub accounts. As a temporary workaround, both members contributed code through the same shared Git identity on the main branch. Although the commit history does not fully reflect individual authorship, we documented all contributions internally to ensure accurate representation of each member’s work. The shared commit history therefore reflects collaborative development activity rather than the work of a single contributor.


| **Category** | **Task Description** | **Anna** | **Jasmine** | **Allen** |
|---------------|----------------------|-----------|--------------|-----------|
| **Design** | App structure, screen flow, and UI layout planning | ✓ | ✓ |   |
| **Frontend** | Navigation setup (Stack + Tab), React Native UI (Task List, Add Task, Details) | ✓ | ✓ |   |
| **Backend / Integration** | REST API setup, Firebase Authentication, API linking, and AsyncStorage integration |   |   | ✓ |
| **Advanced Features** | Camera API, Social Sharing, External API connection, and Auth implementation |   |   | ✓ |
| **State Management** | Context API, Reducer structure, and type definitions | ✓ |   | ✓ |
| **Testing** | Frontend testing and bug reporting | ✓ | ✓ | ✓ |
| **Deployment** | EAS Build configuration, packaging, and final presentation |   | ✓ | ✓ |

---

## **Timeline**

| **Week** | **Tasks** |
|-----------|-----------|
| **Week 1** | • Set up Git repository and Expo TypeScript project.<br>• Define navigation routes and screen structure.<br>• Design Context API structure for global state.<br>• Set up mock REST API (JSON Server). |
| **Week 2** | • Implement Home and Add Task screens with FlatList and input form.<br>• Integrate AsyncStorage for persistent task storage.<br>• Connect to mock REST API to fetch categories.<br>• Develop navigation between Home and Task Details. |
| **Week 3** | • Implement Expo Notifications for task reminders.<br>• Integrate Expo Camera for photo attachment to tasks.<br>• Test image storage and display in Task Details.<br>• Refine form validation and task editing. |
| **Week 4** | • Integrate Firebase/Supabase Authentication.<br>• Connect app with external API (e.g., weather/news API).<br>• Add social sharing functionality using React Native Share API.<br>• Optimize Context and AsyncStorage performance. |
| **Week 5** | • Conduct full integration testing (Frontend + Backend + Advanced Features).<br>• Fix UI inconsistencies and responsiveness issues.<br>• Finalize EAS Build configuration for both platforms.<br>• Prepare presentation draft. |
| **Week 6** | • Complete final testing and debugging.<br>• Record demo video and prepare slides.<br>• Conduct final presentation and submit build and documentation. |
