const generateSequenceId = async (Model, field, prefix) => {
  const lastDoc = await Model.findOne({}, { [field]: 1 })
    .sort({ createdAt: -1 })
    .lean();

  if (!lastDoc || !lastDoc[field]) {
    return `${prefix}-0001`;
  }

  const parts = String(lastDoc[field]).split('-');
  const num = parseInt(parts[parts.length - 1], 10);
  const nextNum = Number.isFinite(num) ? num + 1 : 1;
  return `${prefix}-${String(nextNum).padStart(4, '0')}`;
};

module.exports = { generateSequenceId };
