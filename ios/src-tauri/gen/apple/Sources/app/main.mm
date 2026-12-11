#include "bindings/bindings.h"
#import <UIKit/UIKit.h>
#import <objc/runtime.h>

// iOS puts a "^ v  keyboard-down" bar above the keyboard on web pages. KokoDocs has its own keyboard-down button on its toolbar, so remove the system bar.
static UIView *noAccessory(id self, SEL _cmd) { return nil; }

int main(int argc, char * argv[]) {
	Class c = NSClassFromString(@"WKContentView");
	if (c) {
		Method m = class_getInstanceMethod(c, @selector(inputAccessoryView));
		if (m) method_setImplementation(m, (IMP)noAccessory);
		else class_addMethod(c, @selector(inputAccessoryView), (IMP)noAccessory, "@@:");
	}
	ffi::start_app();
	return 0;
}
