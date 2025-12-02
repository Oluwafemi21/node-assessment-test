export const splitInstruction = (instruction: string) => {
    return instruction.split(" ").filter((word) => {
        if (word !== "") return word;
    });
};
