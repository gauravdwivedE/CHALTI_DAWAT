const mongoose  = require('mongoose');
const transactionModel = require('../models/transaction.model')
const { createTransactionSchema } = require("../validations/transaction.validation");


module.exports.createTransaction = async (req, res) => {
  try {
    const user = req.user._id
    const { type, amount, category, description, date } = req.body || {};
    const { error } = createTransactionSchema.validate({ type, amount, category, description, date })

    if (error) {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }

    // Create transaction linked to the logged-in user
    const transaction = await transactionModel.create({
      user, // Assuming user is authenticated and attached to req.user
      type,
      amount,
      category,
      description,
      date: date,
    });

     res.status(201).json({
      success: true,
      message: "Transaction created successfully",
      transaction,
    });
  } catch (err) {
    console.error(err);
     res.status(500).json({
      success: false,
      error: "Internal server error",
    });
  }
}

module.exports.getRecentTransactions = async (req, res) => {
  try {
    const userId = req.user._id; 
    const limit = parseInt(req.query.limit) || 10; // Default to 5 recent transactions

    // Find transactions for this user, sorted by date descending
    const transactions = await transactionModel.find({ user: userId })
      .sort({ createdAt: -1 }) // Most recent first
      .limit(limit);

     res.status(200).json({
      success: true,
      count: transactions.length,
      transactions,
    });
  } catch (err) {
    console.error(err);
     res.status(500).json({
      success: false,
      error: "Internal server error",
    });
  }
}

module.exports.getAllTransactions = async (req, res) => {
  try {
    const userId = req.user._id; // replace with req.user._id in production

    // Aggregate transactions, group by date, and sort transactions within each date
    const transactions = await transactionModel.aggregate([
      // Match transactions for the user
      { $match: { user: new mongoose.Types.ObjectId(userId) } },

      // Sort by date descending first (most recent transactions first)
      { $sort: { date: -1 } },

      // Format date as YYYY-MM-DD
      {
        $project: {
          type: 1,
          amount: 1,
          category: 1,
          description: 1,
          date: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
          originalDate: "$date", // optional: keep full datetime
        },
      },

      // Group by date
      {
        $group: {
          _id: "$date",
          transactions: { $push: "$$ROOT" }, // transactions stay in sorted order
          totalIncome: { $sum: { $cond: [{ $eq: ["$type", "income"] }, "$amount", 0] } },
          totalExpense: { $sum: { $cond: [{ $eq: ["$type", "expense"] }, "$amount", 0] } },
        },
      },

      // Sort groups by date descending
      { $sort: { _id: -1 } },

      // Rename _id to date
      {
        $project: {
          _id: 0,
          date: "$_id",
          transactions: 1,
          totalIncome: 1,
          totalExpense: 1,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      count: transactions.length,
      transactions,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      error: "Internal server error",
    });
  }
}

module.exports.deleteTransaction = async (req, res) => {
  try {
    const userId = req.user._id
    const transactionId = req.params.id; 
    
    const transaction = await transactionModel.findOne({ _id:transactionId, user:userId });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }

    await transaction.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Transaction deleted successfully",
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      error: "Internal server error",
    });
  }
}

// module.exports.getCurrentWeekTransaction = async (req, res) => {
//   try {
//     const userId = req.user._id

//    const today = new Date(); // current date
//    const dayOfWeek = today.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
     
//    // Calculate difference to get back to Monday
//    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
     
//    // Start of week (Monday)
//    const startOfWeek = new Date(today);
//    startOfWeek.setDate(today.getDate() + diffToMonday);
//    startOfWeek.setHours(0, 0, 0, 0);
     
//    // End of week (Sunday)
//    const endOfWeek = new Date(startOfWeek);
//    endOfWeek.setDate(startOfWeek.getDate() + 6);
//    endOfWeek.setHours(23, 59, 59, 999);
     
//    console.log("Start of week:", startOfWeek.toDateString());
//    console.log("End of week:", endOfWeek.toDateString());

//   const transaction = await transactionModel.aggregate([
//   {
//     $match: {
//       user: userId,
//       date: { $gte: startOfWeek, $lte: endOfWeek }
//     }
//   },
//   {
//     $sort: { date: 1 } // sort by date ascending
//   },
//   {
//     $group: {
//       _id: "$type", // group by type field
//       transactions: { $push: "$$ROOT" } // keep all transaction details
//     }
//   }
//  ]);

// // Days of the week (Monday = 0, Sunday = 6)
// const daysOfWeek = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// // Initialize result with 0 values for each day
// const weeklyData = daysOfWeek.map(day => ({
//   day,
//   income: 0,
//   expense: 0
// }));

// // Flatten transactions by type
// transaction.forEach(group => {
//   const type = group._id; // "income" or "expense"
//   group.transactions.forEach(t => {
//     const dayIndex = t.date.getDay() === 0 ? 6 : t.date.getDay() - 1; // convert Sun=0 to index 6
//     weeklyData[dayIndex][type] += t.amount; // sum amounts per type
//   });
//   });

//     return res.status(200).json({
//       success: true,
//       message: "Transaction report fetched successfully",
//      weeklyData
//     })

//   } catch (err) {
//     console.error(err);
//     return res.status(500).json({
//       success: false,
//       error: "Internal server error",
//     });
//   }
// }

module.exports.getCurrentWeekTransaction = async (req, res) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(400).json({
        success: false,
        error: "User not found in request",
      });
    }

    let userId = req.user._id;
    
    const today = new Date();
    const dayOfWeek = today.getUTCDay(); // 0=Sun, 1=Mon, ..., 6=Sat

    // Convert Sunday=0 to 7 so Monday=1,...Sunday=7
    const isoDay = dayOfWeek === 0 ? 7 : dayOfWeek;

    // Start of week (Monday)
    const startOfWeek = new Date(today);
    startOfWeek.setUTCDate(today.getUTCDate() - (isoDay - 1));
    startOfWeek.setUTCHours(0, 0, 0, 0);

    // End of week (Sunday)
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setUTCDate(startOfWeek.getUTCDate() + 6);
    endOfWeek.setUTCHours(23, 59, 59, 999);


    // Fetch transactions for this week
    const transactions = await transactionModel.find({
      user: userId,
      date: { $gte: startOfWeek, $lte: endOfWeek },
    }).lean();


    const daysOfWeek = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const weeklyData = daysOfWeek.map((day) => ({ day, income: 0, expense: 0 }));

    // Sum income/expense per day
    transactions.forEach((t) => {
      const d = new Date(t.date);
      const dayIndex = d.getUTCDay() === 0 ? 6 : d.getUTCDay() - 1; // Mon=0, Sun=6
      weeklyData[dayIndex][t.type] += t.amount;
    });

    return res.status(200).json({
      success: true,
      message: "Transaction report fetched successfully",
      weeklyData,
    });
  } catch (err) {
    console.error("Error in getCurrentWeekTransaction:", err.message, err.stack);
    return res.status(500).json({
      success: false,
      error: err.message || "Internal server error",
    });
  }
};

module.exports.getTodaysData = async (req, res) => {
  try {
    // ✅ Check if req.user exists
    if (!req.user || !req.user._id) {
      return res.status(400).json({
        success: false,
        error: "User ID missing from request"
      });
    }

    let userId;
    try {
      userId = new mongoose.Types.ObjectId(req.user._id); // cast to ObjectId
    } catch (e) {
      console.error("Invalid userId:", req.user._id);
      return res.status(400).json({ success: false, error: "Invalid user ID" });
    }

    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59, 999);

    async function getTransactionSummary(userId, type) {
      try {
        const result = await transactionModel.aggregate([
          {
            $match: {
              user: userId,
              type: type,
              date: { $gte: startOfDay, $lte: endOfDay }
            }
          },
          {
            $group: {
              _id: null,
              totalAmount: { $sum: "$amount" },
              count: { $sum: 1 }
            }
          }
        ]);

        return result[0] || { totalAmount: 0, count: 0 };
      } catch (aggErr) {
        console.error(`Aggregation error for ${type}:`, aggErr);
        throw aggErr;
      }
    }

    const incomeSummary = await getTransactionSummary(userId, "income");
    const expenseSummary = await getTransactionSummary(userId, "expense");

    return res.status(200).json({
      success: true,
      message: "Transaction report fetched successfully",
      incomeSummary,
      expenseSummary
    });

  } catch (err) {
    console.error("Error in getTodaysData:", err);
    return res.status(500).json({
      success: false,
      error: err.message || "Internal server error"
    });
  }
};
