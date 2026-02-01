import { useState, useRef } from "react";
import axios from "../api/axios";

const LOGIN_URL = "/login";

export default function Login() {
    const errRef = useRef();

    const [user, setUser] = useState("");
    const [pwd, setPwd] = useState("");
    const [errMsg, setErrMsg] = useState("");
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const response = await axios.post(
                LOGIN_URL,
                JSON.stringify({ user, pwd }),
                {
                    headers: { "Content-Type": "application/json" },
                    withCredentials: true
                }
            );

            console.log(response.data);
            setSuccess(true);

        } catch (err) {
            if (!err?.response) {
                setErrMsg("No Server Response");
            } else if (err.response?.status === 401) {
                setErrMsg("Invalid Username or Password");
            } else {
                setErrMsg("Login Failed");
            }
            errRef.current.focus();
        }
    };

    return (
        <>
            {success ? (
                <h1>Logged In</h1>
            ) : (
                <section>
                    <p ref={errRef} className={errMsg ? "errmsg" : "offscreen"}>
                        {errMsg}
                    </p>

                    <h1>Log In</h1>

                    <form onSubmit={handleSubmit}>
                        <label>Username:</label>
                        <input
                            type="text"
                            onChange={(e) => setUser(e.target.value)}
                            required
                        />

                        <label>Password:</label>
                        <input
                            type="password"
                            onChange={(e) => setPwd(e.target.value)}
                            required
                        />

                        <button>Submit</button>
                    </form>
                    <p>
                        Didn't register yet?<br />
                        <span className="line">
                            <a href="/">Register</a>
                        </span>
                    </p>
                </section>
            )}
        </>
    );
}
