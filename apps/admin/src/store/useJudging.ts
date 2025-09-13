import { create } from 'zustand';

export type Judge = {
    judgeId: string | null;
    alias: string;
    content: string;
    votedFor: string[];
};

export type JudgingFormInput = {
    _id: string;
    battleId: string;
    judges: Judge[];
    battleEmceeIds: string[];
};

type UseJudgingStoreProps = {
    openModal: boolean;
    setOpenModal: (open: boolean) => void;
    judgingFormValues: JudgingFormInput;
    setJudgingFormValues: (values: JudgingFormInput) => void;
    resetJudgingStore: () => void;
};

const initialValues: JudgingFormInput = {
    _id: '',
    battleId: '',
    judges: [],
    battleEmceeIds: [],
};

export const useJudging = create<UseJudgingStoreProps>((set) => {
    return {
        openModal: false,
        setOpenModal: (open: boolean) => set({ openModal: open }),
        judgingFormValues: initialValues,
        setJudgingFormValues: (values: JudgingFormInput) => {
            set({ judgingFormValues: values });
        },
        resetJudgingStore: () => {
            set({
                openModal: false,
                judgingFormValues: initialValues,
            });
        },
    };
});
