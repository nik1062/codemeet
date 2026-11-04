import { create } from 'zustand';

const useRoomStore = create((set) => ({
  isInterviewMode: true,
  currentRole: 'interviewer', // 'interviewer' | 'candidate' | 'observer'
  canEdit: true,
  participants: [
    { id: 'usr-1', name: 'Interviewer (Lead)', role: 'interviewer', canEdit: true, isMuted: false, isVideoOff: false },
    { id: 'usr-2', name: 'Candidate (Alex)', role: 'candidate', canEdit: true, isMuted: false, isVideoOff: false }
  ],
  connectionStatus: 'disconnected', // 'connected', 'disconnected', 'connecting'

  setInterviewMode: (mode) => set({ isInterviewMode: mode }),
  
  setCurrentRole: (role) => set({
    currentRole: role,
    canEdit: role !== 'observer'
  }),
  
  setCanEdit: (canEdit) => set({ canEdit }),

  setParticipants: (participants) => set({ participants }),

  addParticipant: (participant) => set((state) => ({
    participants: [...state.participants, {
      id: participant.id || `p-${Date.now()}`,
      name: participant.name || 'New Participant',
      role: participant.role || 'observer',
      canEdit: participant.canEdit !== undefined ? participant.canEdit : (participant.role !== 'observer'),
      isMuted: !!participant.isMuted,
      isVideoOff: !!participant.isVideoOff
    }]
  })),

  updateParticipant: (participantId, updates) => set((state) => ({
    participants: state.participants.map(p => 
      (p.id === participantId || p.socketId === participantId) ? { ...p, ...updates } : p
    )
  })),

  removeParticipant: (participantId) => set((state) => ({
    participants: state.participants.filter(p => p.id !== participantId && p.socketId !== participantId)
  })),

  setConnectionStatus: (status) => set({ connectionStatus: status })
}));

export default useRoomStore;
