/* Downloads one of the API's Excel exports (GET /excel/<resource>) as `<resource>.xlsx` */
export const exportExcel = (resource: 'applications' | 'participant-details') =>
  fetch(
    `${process.env.NEXT_PUBLIC_API_ENDPOINT}/excel/${resource}`,
    {
      method: "GET",
      credentials: "include",
    }
  )
  .then(res => res.blob())
  .then(blob => {
    const url = window.URL.createObjectURL(blob);
    const link = document?.createElement('a');
    link.href = url;
    link.setAttribute('download', `${resource}.xlsx`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  });
