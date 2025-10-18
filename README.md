# VideoCall - Real-time Video Conferencing Application

A modern, feature-rich video conferencing application built with Next.js, WebRTC, and TypeScript.

## Features

- **Multi-party Video Conferencing** - Connect with multiple participants in HD quality
- **Real-time Chat** - Send messages to all participants during the meeting
- **Screen Sharing** - Share your screen with other participants
- **Admin Controls** - Manage participants, mute/unmute, and control meeting settings
- **Meeting Management** - Create, track, and manage meeting sessions
- **Role-based Permissions** - Admin, participant, and viewer roles with different capabilities
- **Responsive Design** - Works seamlessly on desktop and mobile devices

## Getting Started

### Prerequisites

- Node.js 18+ 
- Modern web browser with WebRTC support

### Installation

1. Clone the repository
2. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`

3. Run the development server:
   \`\`\`bash
   npm run dev
   \`\`\`

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

### Creating a Meeting

1. Click "Create New Meeting" on the landing page
2. Share the meeting ID with participants
3. Start your video conference

### Joining a Meeting

1. Enter the meeting ID provided by the organizer
2. Click "Join Meeting"
3. Allow camera and microphone permissions when prompted

### During a Meeting

- **Microphone/Camera** - Toggle audio and video with the control buttons
- **Screen Share** - Click the share button to share your screen
- **Chat** - Open the chat panel to send messages
- **Admin Controls** - If you're the admin, click "Admin" to manage participants

## Architecture

### Core Services

- **WebRTC Service** - Manages peer connections and media streams
- **Signaling Service** - Handles peer discovery and connection negotiation
- **Chat Service** - Manages real-time messaging
- **Meeting Service** - Tracks meeting state and participants
- **Admin Service** - Handles administrative actions
- **Screen Share Service** - Manages screen sharing sessions

### Components

- `MeetingRoom` - Main meeting interface
- `VideoStream` - Individual video display
- `ChatPanel` - Real-time chat interface
- `ControlBar` - Meeting controls
- `AdminPanel` - Admin management interface
- `ScreenShareView` - Screen share display

## Technology Stack

- **Frontend**: Next.js, React, TypeScript
- **Real-time Communication**: WebRTC
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **State Management**: React Hooks

## Browser Support

- Chrome/Chromium 90+
- Firefox 88+
- Safari 14.1+
- Edge 90+

## Performance Considerations

- Adaptive bitrate streaming for video quality
- Efficient peer connection management
- Optimized re-renders with React hooks
- Lazy loading of components

## Security

- Peer-to-peer encrypted connections
- No central server storing media
- Secure signaling with message validation
- Role-based access control

## Future Enhancements

- Recording functionality
- Virtual backgrounds
- Meeting transcription
- Advanced analytics
- Mobile app support
- Persistent meeting history

## License

MIT

## Support

For issues and feature requests, please open an issue on GitHub.
