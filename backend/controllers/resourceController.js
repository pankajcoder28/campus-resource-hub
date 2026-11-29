
const uploadFileToB2 = require("../utils/fileUpload");

exports.uploadResource = async (req, res, next) => {
  try {
    // Upload the validated file to Backblaze B2
    const uploadedFile = await uploadFileToB2(req.file);

    res.status(201).json({
      status: "success",
      message: "File uploaded successfully to Backblaze B2",

      data: {
        file: uploadedFile,
      },
    });
  } catch (error) {
    next(error);
  }
};
