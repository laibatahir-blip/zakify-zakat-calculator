// ===========================================================
// Project  : Zakify - Zakat Calculator
// Language : C++
// Topics   : variables, cin/cout, operators, if/else, switch,
//            loops, functions
// ===========================================================
#include <iostream>
using namespace std;

// ---------------------- FUNCTIONS --------------------------

// Shows the menu
void showMenu() {
    cout << "\n==================================\n";
    cout << "        ZAKAT CALCULATOR\n";
    cout << "==================================\n";
    cout << "1. Calculate Zakat\n";
    cout << "2. Show Nisab information\n";
    cout << "3. Exit\n";
    cout << "Enter your choice: ";
}

// Shows the Nisab information
void showInfo() {
    cout << "\n--- Nisab information ---\n";
    cout << "Silver Nisab : 52.5 tola\n";
    cout << "Zakat rate   : 2.5 percent\n";
    cout << "Zakat is fard when your total wealth is\n";
    cout << "equal to or more than the Nisab value.\n";
}

// Prints the question for the given number (1 to 7)
void showQuestion(int number) {
    switch (number) {
        case 1: cout << "Silver price per tola today (Rs): "; break;
        case 2: cout << "Cash in hand and bank (Rs): "; break;
        case 3: cout << "Gold you own (in tola): "; break;
        case 4: cout << "Gold price per tola today (Rs): "; break;
        case 5: cout << "Silver you own (in tola): "; break;
        case 6: cout << "Value of business goods (Rs): "; break;
        case 7: cout << "Total debts you must pay (Rs): "; break;
    }
}

// Asks the question and keeps asking until the number is 0 or more
double readAmount(int number) {
    double value;
    showQuestion(number);
    cin >> value;
    while (value < 0) {
        cout << "Invalid input! Please enter a number (0 or more).\n";
        showQuestion(number);
        cin >> value;
    }
    return value;
}

// Shows the result on the screen
void showResult(double cash, double goldValue, double silverValue,
                double businessGoods, double debts,
                double totalWealth, double nisabValue) {
    cout << "\n========== ZAKAT RESULT ==========\n";
    cout << "Cash                      : Rs " << cash << endl;
    cout << "Gold value                : Rs " << goldValue << endl;
    cout << "Silver value              : Rs " << silverValue << endl;
    cout << "Business goods            : Rs " << businessGoods << endl;
    cout << "Debts (minus)             : Rs " << debts << endl;
    cout << "----------------------------------\n";
    cout << "Total wealth              : Rs " << totalWealth << endl;
    cout << "Nisab (52.5 tola silver)  : Rs " << nisabValue << endl;

    if (totalWealth >= nisabValue) {
        cout << "\nZakat is FARD on you.\n";
        cout << "Zakat to pay (2.5%)       : Rs " << totalWealth * 0.025 << endl;
    } else {
        cout << "\nYour wealth is less than Nisab.\n";
        cout << "Zakat is NOT fard.\n";
    }
    cout << "==================================\n";
}

// Takes the details, does the calculation and shows the result
void calculateZakat() {
    double silverPrice, cash, goldTola, goldPrice, silverTola;
    double businessGoods, debts;
    goldPrice = 0;

    cout << "\n--- Enter your details (type 0 if you have none) ---\n";

    // Silver price is needed to find the Nisab, so it cannot be zero
    do {
        silverPrice = readAmount(1);
        if (silverPrice == 0) {
            cout << "Silver price must be more than 0.\n";
        }
    } while (silverPrice == 0);

    cash = readAmount(2);
    goldTola = readAmount(3);
    if (goldTola > 0) {
        goldPrice = readAmount(4);
    }
    silverTola = readAmount(5);
    businessGoods = readAmount(6);
    debts = readAmount(7);

    // Calculations
    double goldValue = goldTola * goldPrice;
    double silverValue = silverTola * silverPrice;
    double totalWealth = cash + goldValue + silverValue + businessGoods - debts;
    double nisabValue = 52.5 * silverPrice;     // Nisab = 52.5 tola of silver

    showResult(cash, goldValue, silverValue, businessGoods, debts,
               totalWealth, nisabValue);
}

// ---------------------- MAIN -------------------------------
int main() {
    int choice;

    cout << fixed;          // show numbers with decimals
    cout.precision(2);      // 2 digits after the decimal point

    do {
        showMenu();
        cin >> choice;

        if (choice == 1) {
            calculateZakat();
        } else if (choice == 2) {
            showInfo();
        } else if (choice == 3) {
            cout << "\nThank you for using Zakat Calculator. Goodbye!\n";
        } else {
            cout << "\nWrong choice. Please enter 1, 2 or 3.\n";
        }
    } while (choice != 3);

    return 0;
}