import Modal from "../../UI/Modal/Modal";
import "./LightboxVideo.scss";

const LightboxVideo = ({ videoUrl, visible, setVisible, title = "Video player" }) => {
  return (
    <Modal media visible={visible} setVisible={setVisible} label={title}>
      <div className="video-wrapper">
        <iframe
          src={visible ? `${videoUrl}?rel=0&autoplay=1` : ""}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        ></iframe>
      </div>
    </Modal>
  );
};

export default LightboxVideo;
