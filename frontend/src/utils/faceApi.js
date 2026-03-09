import axios from 'axios';

// This points to the Python face-recognition container (port 8020)
// It is set in frontend/.env as REACT_APP_FACE_URL
const FACE_BASE = process.env.REACT_APP_FACE_URL || 'http://localhost:8020';

const faceApi = axios.create({ baseURL: FACE_BASE });

export default faceApi;
