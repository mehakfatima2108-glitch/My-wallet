#include "httplib.h"
#include <iostream>
#include <fstream>
#include <string>

using namespace std;
const int MAX_RECORDS = 100;

string txNames[MAX_RECORDS];
double txAmounts[MAX_RECORDS];
string txTypes[MAX_RECORDS];
int txCount = 0;

string goalNames[MAX_RECORDS];
double goalAmounts[MAX_RECORDS];
string goalCategories[MAX_RECORDS];
int goalCount = 0;

double totalBalance = 0.0;
void registerUser(string name, string age, string phone, string email, string password) {
    ofstream outFile("user.txt");
    if (outFile.is_open()) {
        outFile << name << "\n";
        outFile << age << "\n";
        outFile << phone << "\n";
        outFile << email << "\n";
        outFile << password << "\n";
        outFile.close();
    }
}
bool verifyLogin(string enteredEmail, string enteredPass) {
    ifstream inFile("user.txt");
    string name, age, phone, savedEmail, savedPass;

    if (inFile.is_open()) {
        getline(inFile, name);
        getline(inFile, age);
        getline(inFile, phone);
        getline(inFile, savedEmail);
        getline(inFile, savedPass);
        inFile.close();

        if (enteredEmail == savedEmail && enteredPass == savedPass) {
            return true;
        }
    }
    return false;
}
bool addTransaction(string title, double amount, string type) {
    if (txCount >= MAX_RECORDS || amount <= 0) {
        return false;
    }
    if (type == "expense" && amount > totalBalance) {
        return false;
    }

    txNames[txCount] = title;
    txAmounts[txCount] = amount;
    txTypes[txCount] = type;
    txCount++;

    if (type == "income") {
        totalBalance += amount;
    } else {
        totalBalance -= amount;
    }

    ofstream outFile("transactions.txt", ios::app);
    if (outFile.is_open()) {
        outFile << title << "," << amount << "," << type << "\n";
        outFile.close();
    }
    return true;
}
double calculate(double a, double b, char op) {
    switch (op) {
        case '+': return a + b;
        case '-': return a - b;
        case '*': return a * b;
        case '/': return (b != 0) ? (a / b) : 0;
        default: return 0;
    }
}
bool addPlannerGoal(string name, double amount, string category) {
    if (goalCount >= MAX_RECORDS || amount < 0) {
        return false;
    }
    goalNames[goalCount] = name;
    goalAmounts[goalCount] = amount;
    goalCategories[goalCount] = category;
    goalCount++;

    ofstream outFile("planner.txt", ios::app);
    if (outFile.is_open()) {
        outFile << category << "," << name << "," << amount << "\n";
        outFile.close();
    }
    return true;
}
int main() {
    httplib::Server svr;
    svr.set_mount_point("/", "./.output/public");

    svr.Post("/api/signup", [](const httplib::Request& req, httplib::Response& res) {
        registerUser(
            req.get_param_value("name"),
            req.get_param_value("age"),
            req.get_param_value("phone"),
            req.get_param_value("email"),
            req.get_param_value("password")
        );
        res.set_content("OK", "text/plain");
    });

    svr.Post("/api/login", [](const httplib::Request& req, httplib::Response& res) {
        if (verifyLogin(req.get_param_value("email"), req.get_param_value("password"))) {
            res.set_content("SUCCESS", "text/plain");
        } else {
            res.set_content("FAIL", "text/plain");
        }
    });
    svr.Post("/api/transaction", [](const httplib::Request& req, httplib::Response& res) {
        string title = req.get_param_value("title");
        double amt = stod(req.get_param_value("amount"));
        string type = req.get_param_value("type");

        if (addTransaction(title, amt, type)) {
            res.set_content(to_string(totalBalance), "text/plain");
        } else {
            res.set_content("ERROR", "text/plain");
        }
    });

    svr.Post("/api/calc", [](const httplib::Request& req, httplib::Response& res) {
        double a = stod(req.get_param_value("a"));
        double b = stod(req.get_param_value("b"));
        char op = req.get_param_value("op")[0];
        res.set_content(to_string(calculate(a, b, op)), "text/plain");
    });

    svr.Post("/api/planner", [](const httplib::Request& req, httplib::Response& res) {
        string name = req.get_param_value("name");
        double amt = stod(req.get_param_value("amount"));
        string cat = req.get_param_value("category");

        if (addPlannerGoal(name, amt, cat)) {
            res.set_content("OK", "text/plain");
        } else {
            res.set_content("ERROR", "text/plain");
        }
    });

    cout << "C++ Wallet Server running on port 8080..." << endl;
    svr.listen("0.0.0.0", 8080);
    return 0;
}