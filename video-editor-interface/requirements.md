# Video Editor Web Interface - Requirements Document

## Introduction

This feature provides a web-based interface for modifying video compositions created with Remotion. Users will be able to visually edit slides, manage images, adjust timing, and customize text content without directly modifying code. The interface will integrate with the existing Remotion project structure and provide real-time preview capabilities.

---

## Requirements

### 1. Slide Selection and Navigation

**As a video editor, I want to select and navigate between slides, so that I can easily access and modify any slide in the video.**

1.1. The system **shall** display a visual list of all slides in the current video composition.

1.2. The system **shall** highlight the currently selected slide in the list.

1.3. The system **shall** allow users to click on any slide to select it for editing.

1.4. The system **shall** display a thumbnail preview for each slide in the list.

1.5. The system **shall** show the slide order number for easy reference.

---

### 2. Slide Duration Management

**As a video editor, I want to modify the duration of individual slides, so that I can control the timing and pacing of the video.**

2.1. The system **shall** display the current duration of the selected slide in seconds.

2.2. The system **shall** provide an input field to modify the slide duration.

2.3. The system **shall** validate that the duration is a positive number (minimum 0.5 seconds).

2.4. The system **shall** update the total video duration display when slide duration changes.

2.5. The system **shall** allow duration input via text field or slider control.

---

### 3. Slide Text Editing

**As a video editor, I want to edit the text content of slides, so that I can customize the message and captions in the video.**

3.1. The system **shall** display the current text content of the selected slide.

3.2. The system **shall** provide a text input area for editing slide text.

3.3. The system **shall** support multi-line text for longer captions.

3.4. The system **shall** provide a character/word count display (recommended max 10 words per caption for readability).

3.5. The system **shall** save text changes in real-time to the project data.

---

### 4. Slide Type Management

**As a video editor, I want to change the type of slide, so that I can create intro, content, or outro slides with appropriate styling.**

4.1. The system **shall** display the current type of the selected slide (Intro, Content, Outro).

4.2. The system **shall** provide a dropdown or button group to change the slide type.

4.3. The system **shall** apply the appropriate visual style based on slide type:
   - **Intro**: Title + subtitle format, first image as background
   - **Content**: Caption text + main image display
   - **Outro**: Title + subtitle format, call-to-action text

4.4. The system **shall** enforce that only one Intro and one Outro slide exist per video.

4.5. The system **shall** automatically position Intro as first slide and Outro as last slide.

---

### 5. Slide Photo Management

**As a video editor, I want to manage the photos associated with slides, so that I can customize the visual content of the video.**

5.1. The system **shall** display the current photo associated with the selected slide.

5.2. The system **shall** allow users to select a different image from the existing `public/images/` folder.

5.3. The system **shall** provide an image picker showing available images as thumbnails.

5.4. The system **shall** allow users to import new photos into the project:
   - 5.4.1. Support drag-and-drop image upload
   - 5.4.2. Support file browser selection
   - 5.4.3. Accept formats: JPG, PNG, GIF, WEBP
   - 5.4.4. Store uploaded images in `public/images/` folder

5.5. The system **shall** allow users to download the current slide's photo:
   - 5.5.1. Provide a download button for the current image
   - 5.5.2. Maintain original image quality on download

5.6. The system **shall** show a preview of the selected image in the editor.

---

### 6. Slide Sorting

**As a video editor, I want to reorder slides, so that I can control the sequence of content in the video.**

6.1. The system **shall** allow drag-and-drop reordering of slides in the slide list.

6.2. The system **shall** provide up/down arrow buttons for moving slides.

6.3. The system **shall** maintain the Intro slide as the first position.

6.4. The system **shall** maintain the Outro slide as the last position.

6.5. The system **shall** update slide order numbers after reordering.

6.6. The system **shall** preserve all slide data when reordering.

---

### 7. Slide Addition and Deletion

**As a video editor, I want to add new slides to the video, so that I can extend the content as needed.**

7.1. The system **shall** provide an "Add Slide" button.

7.2. The system **shall** add new slides as "Content" type by default.

7.3. The system **shall** insert new slides before the Outro slide.

7.4. The system **shall** provide default values for new slides:
   - 7.4.1. Duration: 5 seconds
   - 7.4.2. Text: "Nuevo slide" (placeholder)
   - 7.4.3. Image: First available image from the project

7.5. The system **shall** allow deletion of Content slides.

7.6. The system **shall** prevent deletion of Intro and Outro slides (only editable).

7.7. The system **shall** show a confirmation dialog before slide deletion.

---

### 8. Video Preview

**As a video editor, I want to preview the video with my changes, so that I can verify the final result before rendering.**

8.1. The system **shall** provide a preview panel showing the current slide.

8.2. The system **shall** allow playback of the entire video from the current position.

8.3. The system **shall** display the current frame number and timestamp.

8.4. The system **shall** allow seeking to any position in the video.

---

### 9. Project Persistence

**As a video editor, I want my changes to be saved, so that I can continue editing later.**

9.1. The system **shall** save project data to a JSON file in the project folder.

9.2. The system **shall** auto-save changes every 30 seconds.

9.3. The system **shall** provide a manual "Save" button.

9.4. The system **shall** load the last saved state when reopening the editor.

---

### 10. Video Composition Selection

**As a video editor, I want to select which video composition to edit, so that I can work on multiple videos in the same project.**

10.1. The system **shall** display a list of available compositions from `src/Root.tsx`.

10.2. The system **shall** allow selecting a composition to edit.

10.3. The system **shall** load the selected composition's slides into the editor.

10.4. The system **shall** show the composition name and dimensions.

---

## Success Criteria

- Users can modify all slide properties (duration, text, type, image) through the web interface
- Users can add, delete, and reorder slides
- Users can import new images and download existing ones
- Changes are persisted and can be used to regenerate the video composition
- The interface is intuitive and responsive
- The preview accurately reflects the final video output