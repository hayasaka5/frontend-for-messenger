import styles from './Settings.module.scss';
import { useWebSocket } from "../utils/WebSocketProvider";
import { useState, useEffect } from "react";
import clsx from "clsx";
import arrow from "../img/arrow.png";
import { useNavigate } from "react-router-dom";
const COLORS = ["green", "red", "blue", "orange", "purple"];

const Settings = () => {
  const {
    changeProfilePictureColor,
    emailChangeError,
    emailChangeSuccess,
    setEmailChangeError,
    changeEmail,
    activeUser,
    changePassword,
    passwordChangeError,
    passwordChangeSuccess,
    setPasswordChangeError
  } = useWebSocket();
  const navigate = useNavigate();
  const [oldPassword, setOldPassword] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [oldPasswordEmailChange, setOldPasswordEmailChange] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [activeColor, setActiveColor] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  useEffect(() => {
    if (activeUser?.colorProfile) {
      const isImage = activeUser.colorProfile.startsWith("http");
      if (isImage) {
        setImageUrl(activeUser.colorProfile);
        setActiveColor("");
      } else {
        setActiveColor(activeUser.colorProfile);
        setImageUrl(null);
      }
    }
  }, [activeUser?.colorProfile]);

  const [uploading, setUploading] = useState(false);
const [fileName, setFileName] = useState("");

const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  if (e.target.files && e.target.files[0]) {
    const file = e.target.files[0];
    setSelectedFile(file);
    setFileName(file.name);
  }
};

const uploadProfilePicture = async () => {
  if (!selectedFile) return;

  const formData = new FormData();
  formData.append("image", selectedFile);
  setUploading(true);

  try {
    const response = await fetch("http://localhost:3000/api/settings/profile-picture", {
      method: "POST",
      credentials: "include",
      body: formData,
    });

    const data = await response.json();
    if (response.ok) {
      setImageUrl(data.user.colorProfile);
      setActiveColor("");
      setSelectedFile(null);
      setFileName("");
    } else {
      console.error("Upload error:", data.message);
    }
  } catch (error) {
    console.error("Upload failed:", error);
  } finally {
    setUploading(false);
  }
};

  const handleColorClick = (color: string) => {
    setActiveColor(color);
    setImageUrl(null);
    changeProfilePictureColor(color);
  };

  const handlePasswordChange = () => {
    if (oldPassword && newPassword) {
      changePassword(oldPassword, newPassword);
    } else {
      setPasswordChangeError("Please fill in all fields");
    }
  };

  const handleEmailChange = () => {
    if (newEmail && oldPasswordEmailChange) {
      changeEmail(oldPasswordEmailChange, newEmail);
    } else {
      setEmailChangeError("Please fill in all fields");
    }
  };
  const handleBackArrowClick = () => {
    navigate("/home");
  };
  const changeState = (
    e: React.ChangeEvent<HTMLInputElement>,
    setFunction: (val: string) => void
  ) => {
    setFunction(e.target.value);
  };

  if (!activeUser) return <div>Loading...</div>;

  const { name } = activeUser;

  return (
    <div className={styles.container}>
      <div className={styles.header}><img src={arrow} alt="backArrow" onClick={handleBackArrowClick}/>Settings</div>
      <div className={styles.settings}>
        <div className={styles.bigText}>Profile picture change</div>
        <div className={styles.pfpSettings}>
          {imageUrl ? (
            <img src={imageUrl} alt="Profile" className={styles.profileImage} />
          ) : (
            <div className={styles[activeColor]}>{name[0].toUpperCase()}</div>
          )}
          <div className={styles.username}>{name}</div>

          <div className={styles.colorPicker}>
            {COLORS.map((color) => (
              <div
                key={color}
                className={clsx(styles[`${color}pfp`], {
                  [styles.active]: color === activeColor && !imageUrl,
                })}
                onClick={() => handleColorClick(color)}
              />
            ))}
          </div>

      <div className={styles.bigText}>Upload new profile picture</div>
<div className={styles.uploadContainer}>
  <label htmlFor="fileInput" className={styles.uploadLabel}>
    Choose Image
  </label>
  <input
    id="fileInput"
    type="file"
    onChange={handleFileChange}
    accept="image/*"
    style={{ display: "none" }}
  />
  {fileName && <div className={styles.uploadInfo}>Selected: {fileName}</div>}
  <div
    className={clsx(styles.uploadButton, uploading && styles.disabled)}
    onClick={!uploading ? uploadProfilePicture : undefined}
  >
    {uploading ? "Uploading..." : "Upload Picture"}
  </div>
</div>

        </div>

        <div className={styles.bigText}>Email change</div>
        <div className={styles.inputContainer}>
          New email:
          <input
            type="email"
            placeholder="Enter new email"
            className={styles.emailInput}
            value={newEmail}
            onChange={(e) => changeState(e, setNewEmail)}
          />
        </div>
        <div className={styles.inputContainer}>
          Current password:
          <input
            type="password"
            placeholder="Enter current password"
            className={styles.passwordInput}
            value={oldPasswordEmailChange}
            onChange={(e) => changeState(e, setOldPasswordEmailChange)}
          />
        </div>
        <div className={styles.bottom}>
          <div className={styles.error}>{emailChangeError}</div>
          <div className={styles.success}>{emailChangeSuccess}</div>
          <div className={styles.button} onClick={handleEmailChange}>
            Change email
          </div>
        </div>

        <div className={styles.bigText}>Password change</div>
        <div className={styles.inputContainer}>
          New Password:
          <input
            type="password"
            placeholder="Enter new password"
            className={styles.passwordInput}
            value={newPassword}
            onChange={(e) => changeState(e, setNewPassword)}
          />
        </div>
        <div className={styles.inputContainer}>
          Current password:
          <input
            type="password"
            placeholder="Enter current password"
            className={styles.passwordInput}
            value={oldPassword}
            onChange={(e) => changeState(e, setOldPassword)}
          />
        </div>
        <div className={styles.bottom}>
          <div className={styles.error}>{passwordChangeError}</div>
          <div className={styles.success}>{passwordChangeSuccess}</div>
          <div className={styles.button} onClick={handlePasswordChange}>
            Change password
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
