import Header from "./Header";
import { useState, useRef } from "react";
import { validateData } from "../utils/Validate";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "../utils/firebase";

const Login = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  const name = useRef(null);
  const email = useRef(null);
  const password = useRef(null);

  const handleSubmit = (event) => {
    event.preventDefault();
    const message = validateData(
      email.current.value,
      password.current.value,
      name.current?.value,
    );
    setErrorMessage(message);

    if (message) return;

    if (isSignUp) {
      createUserWithEmailAndPassword(
        auth,
        email.current.value,
        password.current.value,
      )
        .then((userCredential) => {
          const user = userCredential.user;
          console.log("User signed up: ", user);
        })
        .catch((error) => {
          const errorCode = error.code;
          const errorMessage = error.message;
          setErrorMessage(errorCode + ": " + errorMessage);
        });
    }
  };

  const toggleSignUp = () => {
    setErrorMessage(null);
    email.current.value = "";
    password.current.value = "";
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
      <form
        onSubmit={handleSubmit}
        className="absolute inset-0 z-10 m-auto flex h-fit w-11/12 max-w-sm flex-col items-center justify-center rounded-xl bg-black p-8 text-white bg-opacity-85"
      >
        <h1 className="mb-4 w-full text-left text-3xl font-bold">
          {isSignUp ? "Sign Up" : "Sign In"}
        </h1>

        {isSignUp && (
          <input
            ref={name}
            type="text"
            placeholder="Name"
            className="p-4 my-4 w-full rounded-lg bg-neutral-800 text-white placeholder:text-neutral-400"
          />
        )}

        <input
          ref={email}
          type="email"
          placeholder="Email Address"
          className="p-4 my-4 w-full rounded-lg bg-neutral-800 text-white placeholder:text-neutral-400"
        />

        <input
          ref={password}
          type="password"
          placeholder="Password"
          className="p-4 my-4 w-full rounded-lg bg-neutral-800 text-white placeholder:text-neutral-400"
        />
        {errorMessage && (
          <p role="alert" className="w-full text-sm text-red-400">
            {errorMessage}
          </p>
        )}
        <button
          type="submit"
          className="bg-red-600 text-white p-4 m-4 w-full rounded-lg"
        >
          {isSignUp ? "Sign Up" : "Sign In"}
        </button>
        <p className="my-4 w-full py-4 text-left">
          {isSignUp ? "Already have an account? " : "Are you a new user?"}{" "}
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
