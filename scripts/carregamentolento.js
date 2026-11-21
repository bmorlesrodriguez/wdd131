const images = document.querySelectorAll(".gallery-image");

images.forEach((image) => {
    const showImage = () => image.classList.add("is-loaded");

    image.addEventListener("load", showImage, { once: true });

    if (image.complete && image.naturalWidth > 0) {
        showImage();
    }
});

const modifiedTime = document.querySelector("#last-modified");
const modifiedDate = new Date(document.lastModified);

if (modifiedTime) {
    if (Number.isNaN(modifiedDate.getTime())) {
        modifiedTime.textContent = document.lastModified;
    } else {
        modifiedTime.dateTime = modifiedDate.toISOString();
        modifiedTime.textContent = new Intl.DateTimeFormat("pt-BR", {
            dateStyle: "long",
            timeStyle: "short",
        }).format(modifiedDate);
    }
}
