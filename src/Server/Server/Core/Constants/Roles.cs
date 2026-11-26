namespace Server.Core.Constants;

public static class Roles
{
    public const string SuperAdmin = "SuperAdmin";
    public const string SalesManager = "SalesManager";
    public const string WarehouseKeeper = "WarehouseKeeper";
    public const string PurchasingManager = "PurchasingManager";
    public const string HRManager = "HRManager";

    public const string SalesAndAdmin = SuperAdmin + "," + SalesManager;
    public const string PurchasingAndAdmin = SuperAdmin + "," + PurchasingManager;
    public const string WarehouseAndAdmin = SuperAdmin + "," + WarehouseKeeper;
    public const string HrAndAdmin = SuperAdmin + "," + HRManager;

    public static readonly string[] AllAdmins = { SuperAdmin };
    public static readonly string[] AllManagers = { SuperAdmin, SalesManager, WarehouseKeeper, PurchasingManager, HRManager };
}
