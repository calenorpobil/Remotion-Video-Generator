# Video Creator Interface - Requirements Document

## Introduction

This feature provides a web-based interface for creating new Instagram-style vertical videos (9:16) from scratch. Users can input a prompt describing the video topic, upload multiple images, and provide a script. The system will use a Docker container with Cline CLI and Mimo v2 AI model to generate the video following the `skill_videoInstagram.md` specifications.

---

## Requirements

### 1. Project Creation Form

**As a content creator, I want to create a new video project, so that I can generate Instagram-style videos from my content.**

1.1. The system **shall** provide a form with the following fields:
   - Prompt (text area for video topic description)
   - Images (file upload for multiple images)
   - Script (text area for narration/script content)

1.2. The system **shall** validate that all required fields are filled before submission.

1.3. The system **shall** display a clear title and instructions for each field.

1.4. The system **shall** provide a "Create Video" button to submit the project.

---

### 2. Prompt Input

**As a content creator, I want to describe my video topic, so that the AI can generate appropriate content.**

2.1. The system **shall** provide a text area for entering the video prompt.

2.2. The system **shall** allow a minimum of 10 characters and maximum of 500 characters.

2.3. The system **shall** display a character count indicator.

2.4. The system **shall** provide example prompts as placeholder text.

---

### 3. Image Upload

**As a content creator, I want to upload multiple images, so that they can be used in the video.**

3.1. The system **shall** allow uploading of multiple images (minimum 1, maximum 20).

3.2. The system **shall** support the following image formats: JPG, PNG, GIF, WEBP.

3.3. The system **shall** enforce a maximum file size of 10MB per image.

3.4. The system **shall** provide drag-and-drop functionality for image upload.

3.5. The system **shall** provide a file browser button as an alternative to drag-and-drop.

3.6. The system **shall** display thumbnails of uploaded images.

3.7. The system **shall** allow removal of individual images before submission.

3.8. The system **shall** display the total number of uploaded images.

---

### 4. Script Input

**As a content creator, I want to provide a script, so that the video narration matches my content.**

4.1. The system **shall** provide a text area for entering the video script.

4.2. The system **shall** allow a minimum of 50 characters and maximum of 2000 characters.

4.3. The system **shall** display a character count indicator.

4.4. The system **shall** provide guidance text suggesting optimal script length.

---

### 5. Project Submission

**As a content creator, I want to submit my project for generation, so that the video can be created.**

5.1. The system **shall** send the project data (prompt, images, script) to the backend server.

5.2. The system **shall** display a loading indicator during submission.

5.3. The system **shall** prevent multiple submissions while processing.

5.4. The system **shall** display a success message upon successful submission.

5.5. The system **shall** display an error message if submission fails.

---

### 6. Project Status Tracking

**As a content creator, I want to track the status of my video generation, so that I know when it's ready.**

6.1. The system **shall** display the current status of the video generation process.

6.2. The system **shall** show the following statuses:
   - Pending (waiting to start)
   - Processing (video being generated)
   - Rendering (video being rendered)
   - Completed (video ready)
   - Failed (error occurred)

6.3. The system **shall** provide a progress indicator for long-running operations.

6.4. The system **shall** allow users to refresh the status manually.

---

### 7. Video Preview and Download

**As a content creator, I want to preview and download my generated video, so that I can use it.**

7.1. The system **shall** display a video player when the video is ready.

7.2. The system **shall** provide a download button to save the video locally.

7.3. The system **shall** store the video in the `projects/` folder.

7.4. The system **shall** generate a unique project ID for each video.

---

### 8. Project History

**As a content creator, I want to see my previously created videos, so that I can access them later.**

8.1. The system **shall** display a list of all video projects.

8.2. The system **shall** show the project name, creation date, and status for each project.

8.3. The system **shall** allow users to click on a project to view details.

8.4. The system **shall** sort projects by creation date (newest first).

---

### 9. Error Handling

**As a content creator, I want clear error messages, so that I can fix issues.**

9.1. The system **shall** display specific error messages for validation failures.

9.2. The system **shall** provide guidance on how to resolve errors.

9.3. The system **shall** allow users to retry failed operations.

9.4. The system **shall** log errors for debugging purposes.

---

### 10. User Experience

**As a content creator, I want an intuitive interface, so that I can create videos easily.**

10.1. The system **shall** have a clean, modern design.

10.2. The system **shall** be responsive and work on different screen sizes.

10.3. The system **shall** provide visual feedback for user interactions.

10.4. The system **shall** use consistent styling with the existing editor interface.

---

## Success Criteria

- Users can create video projects by providing prompt, images, and script
- Images are uploaded and validated correctly
- Video generation is triggered via Docker container
- Users can track the status of their video generation
- Generated videos can be previewed and downloaded
- The interface is intuitive and user-friendly
- Error handling provides clear feedback