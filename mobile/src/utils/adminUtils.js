export const getStatusColor = (status, colors) => {
  switch (status) {
    case "completed":
      return colors.positiveChange;
    case "pending":
      return "#F59E0B";
    case "processing":
      return "#3B82F6";
    case "failed":
      return colors.negativeChange;
    case "cancelled":
      return colors.secondary;
    default:
      return colors.secondary;
  }
};
