import Header from "./Header";
import { useState } from "react";

const Login = () => {
  const [isSignUp, setIsSignUp] = useState(false);

  const toggleSignUp = () => {
    setIsSignUp((currentMode) => !currentMode);
  };

  return (
    <div className="relative isolate flex min-h-screen flex-col bg-neutral-950 text-white">
      <Header />
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <img
          src="https://assets.nflxext.com/ffe/siteui/vlv3/d7d7e0ca-4d20-4cae-b8b0-5c398857c082/web/IN-en-20261130-TRIFECTA-perspective_8e049c64-d1f7-4102-b53e-762fae559f9d_medium.jpg"
          alt="Netflix Logo"
        />
      </div>
      <form className="absolute inset-0 z-10 m-auto flex h-fit w-11/12 max-w-sm flex-col items-center justify-center rounded-xl bg-black p-8 text-white bg-opacity-85">
        <h1 className="mb-4 w-full text-left text-3xl font-bold">
          {isSignUp ? "Sign Up" : "Sign In"}
        </h1>

        {isSignUp && (
          <input
            type="text"
            placeholder="Name"
            className="p-4 my-4 w-full rounded-lg bg-neutral-800 text-white placeholder:text-neutral-400"
          />
        )}

        <input
          type="email"
          placeholder="Email Address"
          className="p-4 my-4 w-full rounded-lg bg-neutral-800 text-white placeholder:text-neutral-400"
        />

        <input
          type="password"
          placeholder="Password"
          className="p-4 my-4 w-full rounded-lg bg-neutral-800 text-white placeholder:text-neutral-400"
        />
        <button
          type="submit"
          className="bg-red-600 text-white p-4 m-4 w-full rounded-lg"
        >
          {isSignUp ? "Sign Up" : "Sign In"}
        </button>
        <p className="my-4 w-full py-4 text-left">
          {isSignUp ? "Already have an account?" : "Are you a new user?"}{" "}
          <button
            type="button"
            onClick={toggleSignUp}
            className="text-white hover:text-red-600"
          >
            {isSignUp ? "Sign in" : "Sign up now"}
          </button>
        </p>
      </form>
    </div>
  );
};

export default Login;
