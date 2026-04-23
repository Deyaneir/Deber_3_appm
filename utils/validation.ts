type TextValidatorOptions = {
  requiredMessage: string;
  minLength?: number;
  minLengthMessage?: string;
  noDigitsMessage?: string;
};

export const createTextValidator = ({
  requiredMessage,
  minLength,
  minLengthMessage,
  noDigitsMessage,
}: TextValidatorOptions) => {
  return ({ value }: { value?: string }) => {
    const trimmedValue = value?.trim();

    if (!trimmedValue) {
      return requiredMessage;
    }

    if (typeof minLength === "number" && trimmedValue.length < minLength) {
      return minLengthMessage ?? requiredMessage;
    }

    if (noDigitsMessage && /\d/.test(trimmedValue)) {
      return noDigitsMessage;
    }

    return undefined;
  };
};