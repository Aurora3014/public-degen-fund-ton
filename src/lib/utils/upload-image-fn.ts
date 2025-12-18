export const uploadImage = async (file: File, address: string): Promise<string> => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("address", address);

  const res = await fetch("/api/pin-image", {
    method: "POST",
    body: formData,
  });

  const data = (await res.json()) as any;
  if (data.status === "error") {
    throw new Error(data.message);
  }

  if (!res.ok) {
    throw new Error("Upload failed, Server error");
  }

  return data.url;
};
