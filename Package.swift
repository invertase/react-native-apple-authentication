// swift-tools-version: 6.0

import PackageDescription

let package = Package(
    name: "RNAppleAuthentication",
    platforms: [.iOS(.v15)],
    products: [
        .library(name: "RNAppleAuthentication", targets: ["RNAppleAuthentication"]),
    ],
    // Paths are relative to the link React Native creates in the app's ios/build/generated/autolinking/libs.
    dependencies: [
        .package(name: "ReactNative", path: "../../../../xcframeworks"),
    ],
    targets: [
        .target(
            name: "RNAppleAuthentication",
            dependencies: [
                .product(name: "ReactHeaders", package: "ReactNative"),
                .product(name: "ReactNativeHeaders", package: "ReactNative"),
                .product(name: "ReactNativeDependenciesHeaders", package: "ReactNative"),
            ],
            path: "ios/RNAppleAuthentication",
            publicHeadersPath: "."
        ),
    ]
)
