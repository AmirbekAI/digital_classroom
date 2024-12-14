export const handleFullscreen = (e) => {
  const windowElement = e.currentTarget.closest('.mosaic-window');
  if (!windowElement) {
    console.error('Window not found');
    return;
  }

  const contentElement = windowElement.querySelector('.mosaic-window-body');
  if (!contentElement) {
    console.error('Content not found');
    return;
  }

  if (!document.fullscreenElement) {
    Promise.resolve()
      .then(() => contentElement.requestFullscreen())
      .catch(() => {
        if (contentElement.webkitRequestFullscreen) {
          return contentElement.webkitRequestFullscreen();
        }
        if (contentElement.mozRequestFullScreen) {
          return contentElement.mozRequestFullScreen();
        }
        if (contentElement.msRequestFullscreen) {
          return contentElement.msRequestFullscreen();
        }
        throw new Error('Fullscreen API not supported');
      })
      .catch(err => console.error('Failed to enter fullscreen:', err));
  } else {
    if (document.exitFullscreen) {
      document.exitFullscreen();
    } else if (document.webkitExitFullscreen) {
      document.webkitExitFullscreen();
    } else if (document.mozCancelFullScreen) {
      document.mozCancelFullScreen();
    } else if (document.msExitFullscreen) {
      document.msExitFullscreen();
    }
  }
}; 