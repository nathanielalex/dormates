type LoadingProps = {
  message: string;
};

export const Loading = ({ message }: LoadingProps) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <div className="loader"></div>
      <div className="text-center font-sans font-bold mt-4">{message}</div>
    </div>
  );
};
