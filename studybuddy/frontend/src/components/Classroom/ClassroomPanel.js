import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

export default function ClassroomPanel({ user }) {
  const [roomId, setRoomId] = useState('');
  const [joined, setJoined] = useState(false);
  const [roomInput, setRoomInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [peers, setPeers] = useState([]);
  const [copied, setCopied] = useState(false);

  const socketRef = useRef(null);
  const localVideoRef = useRef(null);
  const localStreamRef = useRef(null);
  const peerConnectionsRef = useRef({});
  const remoteVideoRefs = useRef({});
  const msgsRef = useRef();

  useEffect(() => {
    return () => {
      localStreamRef.current?.getTracks().forEach(t => t.stop());
      socketRef.current?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (msgsRef.current) msgsRef.current.scrollTop = msgsRef.current.scrollHeight;
  }, [messages]);

  const createRoom = () => {
    const id = Math.random().toString(36).slice(2, 8).toUpperCase();
    setRoomInput(id);
  };

  const joinRoom = async () => {
    const id = roomInput.trim().toUpperCase();
    if (!id) return;
    setRoomId(id);

    // Get local media
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      localStreamRef.current = stream;
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;
    } catch (err) {
      console.warn('Camera/mic not available:', err);
    }

    // Connect socket
    socketRef.current = io(SOCKET_URL);

    socketRef.current.on('room-users', (users) => {
      setPeers(users.filter(u => u.id !== socketRef.current.id));
    });

    socketRef.current.on('user-joined', async ({ socketId, userName }) => {
      setPeers(prev => [...prev.filter(p => p.id !== socketId), { id: socketId, userName }]);
      setMessages(prev => [...prev, { system: true, text: `${userName} joined the room` }]);
      // Initiate WebRTC offer
      const pc = createPeerConnection(socketId);
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach(t => pc.addTrack(t, localStreamRef.current));
      }
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      socketRef.current.emit('offer', { offer, to: socketId });
    });

    socketRef.current.on('offer', async ({ offer, from }) => {
      const pc = createPeerConnection(from);
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach(t => pc.addTrack(t, localStreamRef.current));
      }
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socketRef.current.emit('answer', { answer, to: from });
    });

    socketRef.current.on('answer', async ({ answer, from }) => {
      const pc = peerConnectionsRef.current[from];
      if (pc) await pc.setRemoteDescription(new RTCSessionDescription(answer));
    });

    socketRef.current.on('ice-candidate', async ({ candidate, from }) => {
      const pc = peerConnectionsRef.current[from];
      if (pc) await pc.addIceCandidate(new RTCIceCandidate(candidate));
    });

    socketRef.current.on('user-left', ({ socketId }) => {
      setPeers(prev => prev.filter(p => p.id !== socketId));
      if (peerConnectionsRef.current[socketId]) {
        peerConnectionsRef.current[socketId].close();
        delete peerConnectionsRef.current[socketId];
      }
    });

    socketRef.current.on('chat-message', (msg) => {
      setMessages(prev => [...prev, msg]);
    });

    socketRef.current.emit('join-room', { roomId: id, userId: user?._id, userName: user?.name || 'Guest' });
    setJoined(true);
  };

  const createPeerConnection = (peerId) => {
    const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
    pc.onicecandidate = (e) => {
      if (e.candidate) socketRef.current.emit('ice-candidate', { candidate: e.candidate, to: peerId });
    };
    pc.ontrack = (e) => {
      if (remoteVideoRefs.current[peerId]) {
        remoteVideoRefs.current[peerId].srcObject = e.streams[0];
      }
    };
    peerConnectionsRef.current[peerId] = pc;
    return pc;
  };

  const sendChat = () => {
    const msg = chatInput.trim();
    if (!msg) return;
    socketRef.current?.emit('chat-message', { roomId, message: msg, userName: user?.name || 'You' });
    setMessages(prev => [...prev, { message: msg, userName: 'You', self: true }]);
    setChatInput('');
  };

  const copyLink = () => {
    navigator.clipboard.writeText(`${window.location.origin}?room=${roomId}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const leaveRoom = () => {
    localStreamRef.current?.getTracks().forEach(t => t.stop());
    socketRef.current?.disconnect();
    setJoined(false);
    setRoomId('');
    setPeers([]);
    setMessages([]);
  };

  if (!joined) {
    return (
      <div>
        <div className="card" style={{ maxWidth: 480 }}>
          <h3>🎥 Virtual Classroom</h3>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20 }}>
            Create a room or join an existing one to study with friends via video call and chat.
          </p>
          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <input type="text" value={roomInput} onChange={e => setRoomInput(e.target.value.toUpperCase())}
              placeholder="Room code (e.g. ABC123)" onKeyDown={e => e.key === 'Enter' && joinRoom()} />
            <button className="btn btn-primary btn-sm" onClick={joinRoom}>Join</button>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={createRoom}>
            Generate room code
          </button>
          {roomInput && (
            <div style={{ marginTop: 12, fontSize: 13, color: 'var(--text-muted)' }}>
              Room code: <strong style={{ color: 'var(--purple)' }}>{roomInput}</strong> — share this with friends!
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <span className="badge badge-purple">Room: {roomId}</span>
        <button className="btn btn-secondary btn-sm" onClick={copyLink}>
          {copied ? '✓ Copied!' : 'Copy invite link'}
        </button>
        <button className="btn btn-danger btn-sm" onClick={leaveRoom}>Leave room</button>
      </div>

      <div className="room-grid">
        <div>
          <div className="video-grid">
            <div className="video-slot">
              <video ref={localVideoRef} autoPlay muted playsInline style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div className="video-label">{user?.name || 'You'} (You)</div>
            </div>
            {peers.map(peer => (
              <div key={peer.id} className="video-slot">
                <video autoPlay playsInline style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  ref={el => { if (el) remoteVideoRefs.current[peer.id] = el; }} />
                <div className="video-label">{peer.userName || 'Peer'}</div>
              </div>
            ))}
            {peers.length === 0 && (
              <div className="video-slot" style={{ background: '#1a1930', color: '#666', fontSize: 13 }}>
                Waiting for others to join...
              </div>
            )}
          </div>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', height: 400 }}>
          <h3 style={{ marginBottom: 10 }}>Room chat</h3>
          <div ref={msgsRef} style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 10 }}>
            {messages.map((m, i) => (
              m.system ? (
                <div key={i} style={{ textAlign: 'center', fontSize: 12, color: 'var(--text-muted)' }}>{m.text}</div>
              ) : (
                <div key={i} style={{ alignSelf: m.self ? 'flex-end' : 'flex-start' }}>
                  {!m.self && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>{m.userName}</div>}
                  <div style={{
                    background: m.self ? 'var(--purple)' : 'var(--purple-light)',
                    color: m.self ? 'white' : 'var(--text)',
                    padding: '6px 12px', borderRadius: 10, fontSize: 13
                  }}>{m.message}</div>
                </div>
              )
            ))}
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <input type="text" value={chatInput} onChange={e => setChatInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendChat()}
              placeholder="Type a message..." style={{ flex: 1, fontSize: 13 }} />
            <button className="btn btn-primary btn-sm" onClick={sendChat}>Send</button>
          </div>
        </div>
      </div>
    </div>
  );
}
