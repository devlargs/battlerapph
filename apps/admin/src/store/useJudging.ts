import { create } from 'zustand';

export type Judge = {
    id: string;
    isEmceeJudge: boolean;
    emceeId?: string;
    name?: string;
    content: string;
};

export type JudgingFormInput = {
    _id: string;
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
