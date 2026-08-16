import { create } from 'zustand';

const useRoomStore = create((set) => ({
  isInterviewMode: true,
  participants: [],
  connectionStatus: 'disconnected', // 'connected', 'disconnected', 'connecting'

  setInterviewMode: (mode) => set({ isInterviewMode: mode }),
  setParticipants: (participants) => set({ participants }),
  addParticipant: (participant) => set((state) => ({ participants: [...state.participants, participant] })),
  removeParticipant: (participantId) => set((state) => ({ participants: state.participants.filter(p => p.id !== participantId) })),
  setConnectionStatus: (status) => set({ connectionStatus: status })
}));

export default useRoomStore;
