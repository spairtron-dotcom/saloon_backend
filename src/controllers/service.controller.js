const Service = require("../models/Service");

async function getServices(req, res) {
  try {
    const services = await Service.find({ isActive: true });
    return res.json(services);
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch services" });
  }
}

async function createService(req, res) {
  try {
    const { name, category, description, price, durationMinutes } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : undefined;

    const service = await Service.create({
      name,
      category,
      description,
      price,
      durationMinutes,
      image
    });

    return res.status(201).json(service);
  } catch (err) {
    return res.status(500).json({ message: "Failed to create service" });
  }
}

async function updateService(req, res) {
  try {
    const { id } = req.params;
    const { name, category, description, price, durationMinutes } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : undefined;

    const update = {
      name,
      category,
      description,
      price,
      durationMinutes,
    };
    if (image) {
      update.image = image;
    }

    const service = await Service.findByIdAndUpdate(id, update, {
      new: true
    });
    if (!service) {
      return res.status(404).json({ message: "Service not found" });
    }
    return res.json(service);
  } catch (err) {
    return res.status(500).json({ message: "Failed to update service" });
  }
}

async function deleteService(req, res) {
  try {
    const { id } = req.params;
    const service = await Service.findByIdAndDelete(id);
    if (!service) {
      return res.status(404).json({ message: "Service not found" });
    }
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ message: "Failed to delete service" });
  }
}

module.exports = {
  getServices,
  createService,
  updateService,
  deleteService
};

